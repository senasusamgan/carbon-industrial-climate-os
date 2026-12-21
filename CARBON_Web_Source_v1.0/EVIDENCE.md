# CARBON — Evidence & Assumptions

Final teaching model aligned with CARBON_IE101_Final_Report.docx and CARBON_Final_Entegre_Model.xlsx (20 December 2026). Published benchmarks are distinguished from fictional plant and investment assumptions. No real plant measurements were obtained.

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

**Limitation:** The distribution point factor includes losses; operating-energy CO₂e is not a verified corporate inventory or product footprint.

## Assumption register

| Module | Default | Unit | Evidence needed |
|---|---|---|---|
| Production | Demand 90; capacity 100; minimum Standard 30 / Intensive 20 | t/day | Orders and capacity logs |
| Production | Variable cost 180 / 220 | EUR/t | Cost accounting by product; define energy cost inclusion |
| Energy | 400 / 600; heat share 60% | kWh/t; % | Metered energy by product and carrier |
| Purchasing | Shared ingredient 40 / 50%; 300 operating days | %; days/year | Bills of materials and production calendar |
| EOQ | Order fee 200; holding 20; comparison lot 1000 | EUR/order; EUR/t/year; t | Purchasing and warehouse records |
| Investment | Strong/weak heat recovery 15 / 3%; strong probability 60% | % | Engineering study and uncertainty estimates |
| Investment | WHR CAPEX 2,500,000; maintenance 120,000; extra electricity 150 | TRY; TRY/year; kWh/day | Vendor quotation, heat balance and measured utility loads |
| Investment | 0.80/1.00/1.35 price factors; 25/50/25 probabilities; 5 years | ratio; %; years | Validated tariff scenarios; no discounting in this model |
| Layout | 120 / 80; handling rate 0.02 | m; EUR/(t·m) | Site survey, flow matrix, transport costs |
| Risk | Overtime recovery limit 15; outside supply limit 30; premiums 60 / 100 | t/day; EUR/t | Shift capacity, qualified supplier offers and contracts |
| Carbon | 0.462 electricity; 0.2021562 gas (LHV) | kg CO₂e/kWh | ETKB 2024; IPCC 2006 + AR5; geography and boundary |


## Final-model sources and boundaries

- ETKB, 2024 electricity generation and consumption-point emission factor information form (published 10 Dec 2026), p. 2: distribution consumption point 0.462 kg CO₂e/kWh.
- IPCC 2006 Vol. 2, Chapter 2, Table 2.3: 56,100 kg CO₂/TJ, 1 kg CH₄/TJ, 0.1 kg N₂O/TJ for natural gas. AR5 Synthesis Report Box 3.2 Table 1 uses GWP100 values 1, 28, 265. Gas = 0.2021562 kg CO₂e/kWh LHV. https://www.ipcc-nggip.iges.or.jp/public/2006gl/vol2.html and https://www.ipcc.ch/report/ar5/syr/
- HOSAB October 2026 prices, https://hosab.org.tr/katilimci/fiyatlar: electricity 3.516914 TRY/kWh, published gas 1.75218007 TRY/kWh. Gas heating-value billing basis unconfirmed; assumption HHV with LHV/HHV=0.90 gives 1.946866744 TRY/kWh LHV. Prices before VAT, not actual invoices.
- JICA historical spray dryer benchmark Table 2.8, PDF p. 89, https://openjicareport.jica.go.jp/pdf/11511847_02.pdf#page=89. 5 t/h example, not observed CARBON plant performance.
- Six days/week, 300 operating days/year, 20 net hours/day. Serial stage rates 8/6/5/6/6.5 t/h.

## Reference checks
Baseline / LP / expected LP+WHR: 43,000 / 40,000 / 37,702 kWh/day and 3,948.61 / 3,673.12 / 3,545.45 t CO₂e/year. At 90 t/day, the model returns 70 Standard + 20 Intensive by LP. WHR incremental five-year EMV TRY 3,495,998.62; 40% loss probability, 2.17-year base-price payback at expected performance, 5.55% break-even gas saving. All WHR probabilities/performance and capital estimates are illustrative. No discounting, financing, inflation, tax, salvage or retrofit downtime. Production EUR variable costs, EOQ and layout savings are distinct from TRY energy and investment metrics.
