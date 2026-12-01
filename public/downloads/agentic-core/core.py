"""Local deterministic reference harness."""
from dataclasses import dataclass
from decimal import Decimal
from time import perf_counter
from uuid import uuid4

DATA = (("DE", 12000), ("DE", 8050), ("SK", 5000))

@dataclass(frozen=True)
class Request:
    tool: str
    country: str

class Denied(Exception):
    pass

class Harness:
    def __init__(self, budget=2, tool=None):
        self.budget = budget
        self.tool = tool or self.revenue

    @staticmethod
    def revenue(country):
        return sum(cents for market, cents in DATA if market == country)

    def run(self, requests):
        trace = uuid4().hex
        start = perf_counter()
        events = []
        answer = None
        status = "rejected"
        try:
            if not requests:
                raise Denied("No request")
            for i, request in enumerate(requests):
                if i >= self.budget:
                    raise Denied("Tool budget exceeded")
                if request.tool != "revenue":
                    raise Denied("Tool not allowed")
                if request.country not in {"DE", "SK"}:
                    raise Denied("Country not allowed")
                events.append({"stage": "policy", "decision": "allow"})
                value = self.tool(request.country)
                expected = sum(row[1] for row in DATA if row[0] == request.country)
                if type(value) is not int or value != expected:
                    raise Denied("Verification failed")
                answer = {"country": request.country, "revenue_eur": str(Decimal(value) / 100), "source": "synthetic-v1"}
                events.append({"stage": "verification", "decision": "pass"})
            status = "verified"
        except Denied as exc:
            events.append({"stage": "denial", "reason": str(exc)})
        except Exception as exc:
            status = "failed"
            events.append({"stage": "error", "type": type(exc).__name__})
        return {"trace_id": trace, "status": status, "answer": answer if status == "verified" else None, "events": events, "latency_ms": round((perf_counter()-start)*1000, 3)}

if __name__ == "__main__":
    import json
    print(json.dumps(Harness().run([Request("revenue", "DE")]), indent=2))
