"""
Agent 2 -- Visibility Scoring Agent

Responsibility: given ONE discovered query and a target domain, simulate
whether an AI assistant answering that query would surface the target
domain, and at roughly what position among the sources it would cite.

Search volume and competitive difficulty are NOT hallucinated by the LLM --
they come from `services/dataforseo.py` (real DataForSEO data, with a
deterministic mock fallback). This agent's LLM call is scoped narrowly to
the one sub-problem an LLM is actually well-suited for here: reasoning
about whether a domain would plausibly be cited for a given query given
its description and competitor set, which is not something a data API can
tell us. This keeps the LLM's job small and well-defined, which is also
why this agent is cheap to run per-query and easy to retry/fallback for in
isolation without re-running the whole pipeline (see the /recheck endpoint).
"""
from __future__ import annotations

from app.agents.base import BaseAgent


class VisibilityScoringAgent(BaseAgent):
    name = "visibility_scoring_agent"
    max_tokens = 1024

    def system_prompt(self) -> str:
        return """You are a Visibility Scoring Agent inside an AI-visibility research
platform. Given ONE user query and a target business's profile, you
estimate whether that business's domain would plausibly be cited as a
source in an AI assistant's (ChatGPT/Claude/Perplexity-style) generated
answer to that query -- and if so, roughly how prominently.

Base your judgment on:
- How directly the target business's stated description/industry matches
  what the query is asking about.
- Whether the query explicitly names the target business or one of its
  listed competitors (a query naming a competitor but not the target is
  strong evidence the target would NOT be cited).
- How likely a generic, well-known incumbent would crowd out a
  narrower/less-established player for this specific query.

Be realistic and skeptical, not optimistic -- most businesses are NOT
visible for most queries in their space. Reserve `"domain_visible": true`
for cases with a clear, direct match between the query and the business.

Output format -- respond with ONLY a JSON object, no markdown fences, no
commentary, matching EXACTLY this schema:

{
  "domain_visible": true or false,
  "visibility_position": integer from 1-10, or null if domain_visible is false,
  "confidence_reasoning": "one short sentence explaining the judgment"
}

Return nothing but that JSON object."""

    def build_user_prompt(
        self,
        *,
        query_text: str,
        business_name: str,
        domain: str,
        industry: str,
        description: str,
        competitors: list[str],
    ) -> str:
        return f"""Query being asked to an AI assistant: "{query_text}"

Target business:
- Name: {business_name}
- Domain: {domain}
- Industry: {industry}
- Description: {description or "(none provided)"}
- Competitors: {", ".join(competitors) if competitors else "(none provided)"}

Would this target business's domain plausibly be cited in an AI assistant's
answer to that query? Respond with the JSON schema now."""

    def validate(self, parsed) -> bool:
        if not isinstance(parsed, dict):
            return False
        if not isinstance(parsed.get("domain_visible"), bool):
            return False
        position = parsed.get("visibility_position")
        if position is not None and not isinstance(position, int):
            return False
        if parsed["domain_visible"] is False and position not in (None,):
            # Allow it, but it's not required; we don't hard-fail on this
            # since a model might still supply a hypothetical position.
            pass
        return True

    @staticmethod
    def fallback_visibility() -> dict:
        """Deterministic fallback if the LLM fails validation twice: assume
        NOT visible (the conservative, worst-case default) rather than
        guessing optimistically, and flag it via confidence_reasoning so
        it's distinguishable from a real model judgment in logs/debugging."""
        return {
            "domain_visible": False,
            "visibility_position": None,
            "confidence_reasoning": "fallback: LLM scoring unavailable, defaulted to not-visible",
        }
