## Architecture walkthrough
Have a 2-minute and a 10-minute version. Draw: client → API (layers) → database / cache / queue → external services. Explain why each piece exists.

## Challenges and trade-offs
Prepare 2–3 stories: a bug that took days (how you found it), a performance fix (measured before/after), a design decision (e.g. "chose EF Core + Dapper for reports because…").

## What you would change
Shows maturity: "I'd add integration tests with Testcontainers earlier", "I'd move email sending to a queue".

## Interview answers
- **Explain your last project's architecture.** Use the structure: purpose and users → high-level diagram → tech choices with reasons → one interesting challenge → result/metrics → what you'd improve.
