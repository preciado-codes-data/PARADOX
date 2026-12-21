# AI assistance and review

[Project guide](README.md)

The participant used OpenAI ChatGPT/Codex throughout development. AI assistance included comparing project ideas, selecting bounded Boolean search, generating substantial portions of the solver, interface, local server, automated tests and benchmark, and drafting the English documentation.

The assistant also ran tests in a separate environment and helped investigate failures. An early test expected only one repair for the release example. Evaluating the second assignment showed that disabling R2 also worked, so the expected result was corrected. A later adversarial check exposed weak validation of Boolean types and rule IDs. The verifier was updated and regression cases were added.

The participant chose the project and discipline, integrated the iterations locally, inspected the interface, and ran the tests and benchmark on Windows. The Windows figures in [Testing](TESTING.md) come from that run.

The application computes results locally using deterministic JavaScript. Explanations use templates derived from the clauses. Running the app requires no AI service or credentials.
