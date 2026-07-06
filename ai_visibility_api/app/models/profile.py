from app.extensions import db
from app.models.base import UUIDPrimaryKeyMixin, TimestampMixin


class BusinessProfile(UUIDPrimaryKeyMixin, TimestampMixin, db.Model):
    __tablename__ = "business_profiles"

    name = db.Column(db.String(255), nullable=False)
    domain = db.Column(db.String(255), nullable=False, index=True)
    industry = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, nullable=True)

    # Stored as JSON rather than a separate Competitor table: competitors are
    # a small, unordered list of domain strings with no independent identity
    # or attributes of their own (no scoring, no relationships back to them).
    # Normalising them into their own table would add a join for zero
    # query-pattern benefit here. If competitors ever needed their own
    # tracked metrics, this would be the first thing to split out.
    competitors = db.Column(db.JSON, nullable=False, default=list)

    status = db.Column(db.String(32), nullable=False, default="created")

    runs = db.relationship(
        "PipelineRun", backref="profile", lazy="dynamic", cascade="all, delete-orphan"
    )
    queries = db.relationship(
        "DiscoveredQuery", backref="profile", lazy="dynamic", cascade="all, delete-orphan"
    )
    recommendations = db.relationship(
        "ContentRecommendation",
        backref="profile",
        lazy="dynamic",
        cascade="all, delete-orphan",
    )

    def to_dict(self):
        return {
            "profile_uuid": self.uuid,
            "name": self.name,
            "domain": self.domain,
            "industry": self.industry,
            "description": self.description,
            "competitors": self.competitors or [],
            "status": self.status,
            "created_at": self.created_at.isoformat(),
            "updated_at": self.updated_at.isoformat(),
        }

    def to_dict_with_stats(self):
        data = self.to_dict()
        data["stats"] = {
            "total_queries_discovered": self.queries.count(),
            "avg_opportunity_score": self._avg_opportunity_score(),
            "total_pipeline_runs": self.runs.count(),
            "total_recommendations": self.recommendations.count(),
        }
        return data

    def _avg_opportunity_score(self):
        from app.models.query import DiscoveredQuery

        result = (
            db.session.query(db.func.avg(DiscoveredQuery.opportunity_score))
            .filter(DiscoveredQuery.profile_uuid == self.uuid)
            .scalar()
        )
        return round(float(result), 4) if result is not None else None
