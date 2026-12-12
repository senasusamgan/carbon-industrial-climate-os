# CARBON — Evidence & Assumptions

All numerical inputs are fictional educational assumptions.

## S1 — Farshchi, Hassanpour & Bayly (2019) — Powder Technology
https://doi.org/10.1016/j.powtec.2019.06.049

Spray drying is an established powder detergent route; formulation and drying influence product properties.

**Limitation:** Does not establish CARBON’s energy or cost coefficients.

## S2 — European Commission — CORDIS detergent atomizer project
https://cordis.europa.eu/project/id/EE.-00109-89

Documents an industrial energy-recovery application in detergent drying.

**Limitation:** Does not validate our 15% / 3% recovery scenarios.

## S3 — IMA Journal of Management Mathematics (2025) — Simple EOQ heuristics
https://academic.oup.com/imaman/article/36/4/649/8251395

Supports classical EOQ and explains limitations under stochastic demand.

**Limitation:** Does not establish our ingredient demand or costs.

## S4 — University of Texas — Facility layout computation
https://utw11041.utweb.utexas.edu/ORMM/omie/computation/unit/lay_add/lay_plant.html

Supports centroid-based rectilinear distance for appropriate movement paths.

**Limitation:** Does not validate the conceptual layout or tariff.

## S5 — MIT Center for Transportation & Logistics — Optimal Production Planning Strategies for Global CPG Company
https://ctl.mit.edu/publications/optimal-production-planning-strategies-global-cpg-company

Demonstrates constrained cost minimization in consumer goods production planning.

**Limitation:** Our two-variable LP is a separate simplified model.

## S6 — TU Delft — MUDE textbook: Decision Analysis
https://mude.citg.tudelft.nl/book/2024/pd/risk-evaluation/decision.html

Supports probability-weighted monetary outcomes under risk neutrality.

**Limitation:** Does not establish investment probabilities or payoffs.

## S7 — GHG Protocol — Corporate Standard
https://ghgprotocol.org/corporate-standard

Provides a framework for corporate GHG accounting, including purchased energy guidance.

**Limitation:** The optional blended factor is not a verified inventory or product footprint.

## Assumption register

| Module | Default | Unit | Evidence needed |
|---|---|---|---|
| Production | Demand 90; capacity 100; minimum Standard 30 / Intensive 20 | t/day | Orders and capacity logs |
| Production | Variable cost 180 / 220 | EUR/t | Cost accounting by product; define energy cost inclusion |
| Energy | 400 / 600; heat share 60% | kWh/t; % | Metered energy by product and carrier |
| Purchasing | Shared ingredient 40 / 50%; 300 operating days | %; days/year | Bills of materials and production calendar |
| EOQ | Order fee 200; holding 20; comparison lot 1000 | EUR/order; EUR/t/year; t | Purchasing and warehouse records |
| Investment | Strong/weak heat recovery 15 / 3%; strong probability 60% | % | Engineering study and uncertainty estimates |
| Investment | Avoided heat price 0.12; annual equivalent cost 60000 | EUR/kWh; EUR/year | Energy invoices and annualized capital/maintenance estimates |
| Layout | 120 / 80; handling rate 0.02 | m; EUR/(t·m) | Site survey, flow matrix, transport costs |
| Risk | Overtime recovery limit 15; outside supply limit 30; premiums 60 / 100 | t/day; EUR/t | Shift capacity, qualified supplier offers and contracts |
| Carbon | Optional blended factor; no default | kg CO2e/kWh | Carrier-specific factors, geography, year, scope |
