# European wheat DON risk explorer

An interactive companion to **Figure 4** of *European wheat trade redistributes climate-related deoxynivalenol risk*.

[Open the interactive map](https://jiangcz-1999.github.io/europe-wheat-don-atlas/)

## Research context

Climate-related changes in wheat contamination can affect the quality of grain received by importing markets even when traded quantities are maintained. The accompanying study examines this connection from European wheat production to bilateral trade and alternative sourcing. The interactive map presents the production-side climate responses that underpin that analysis. It allows the regional patterns, national summaries and temperature–precipitation contributions in Figure 4 to be examined together.

The study assembles 1,000 reporting records from 30 European countries, with reported sample counts totalling 15,072. Model fitting uses the 907 records with usable responses and complete geographical and climatic information. These record counts differ from the number of samples represented by an aggregate report. Spatial predictions cover 93 crop-season units in 19 wheat-producing countries. National harvested-area weights total 33.09 million hectares in 2024.

## Using the interactive map

Choose **SSP1–2.6, SSP2–4.5, SSP3–7.0 or SSP5–8.5**. With both sliders at zero, the page reproduces the selected Figure 4 projection. The map shows the change from the corresponding current prediction. Its colour scale is shared across pathways.

The temperature slider adds an offset between −2°C and +2°C to the local temperature under the selected SSP, in 0.25°C steps. The rainfall slider changes local SSP precipitation by −30% to +30%, in 5% steps. For example, +1°C and +10% apply one additional degree of warming and multiply each local SSP precipitation value by 1.10. Switching pathways retains these offsets, so the same adjustment can be compared across SSPs. **Reset to selected SSP** returns both offsets to zero.

Select a country on the map or in the country menu to inspect its current and future responses. The component chart separates temperature, precipitation and their interaction. The table lists all 19 countries in descending order of the combined change under the selected pathway. The latitude profile summarizes variation in two-degree bands. The grid-centre option shows the analytical locations used for spatial prediction.

The map can be exported as an SVG for inspection. Numerical summaries accompanying an exported map should retain the selected SSP, additional temperature and rainfall settings, and response measure.

## What the response measures

DON is **deoxynivalenol**, a mycotoxin associated with Fusarium infection of wheat. The model outcome is a harmonized proportional DON response. It combines binary outcomes from individual concentrations, reported exceedance fractions and probabilities derived from aggregate concentration statistics. The calculation reference is 1,000 µg kg⁻¹. Percentage values should be interpreted with that outcome definition and the different reporting bases in mind.

Changes are expressed in **percentage points (pp)**. A response moving from 4% to 5% increases by 1 pp. Temperature and precipitation contributions are calculated by perturbing each predictor separately. The interaction equals the combined change minus those two separate contributions. These components describe the fitted model response under the specified perturbations.

Country values use the study’s within-country crop-distribution weights. The European summary is weighted by official national wheat harvested area. The countries included are Austria, Bosnia and Herzegovina, Denmark, Estonia, France, Germany, Hungary, Italy, Latvia, Lithuania, North Macedonia, Poland, Romania, Serbia, Spain, Sweden, Turkey, Ukraine and the United Kingdom.

## Climate and model basis

The SSP comparisons use downscaled **ACCESS-CM2** climate data from WorldClim CMIP6. Warmest-quarter temperature differences and precipitation ratios between 2081–2100 and 2021–2040 perturb the flowering-period temperature and precipitation predictors. The fitted random forest contains 1,400 trees. Its remaining four predictors and the crop conditions are held fixed. Inputs are bounded by the observed ranges used in the study.

The additional slider offsets are sensitivity experiments around each selected SSP. They use evaluations of the fitted model at the available slider positions. The extra offsets do not represent additional climate-model simulations. Interpretation is conditional on the study’s climate inputs, response harmonization and spatial coverage.

Map display uses interpolation and smoothing of the analytical predictions, clipped to wheat cultivation and country polygons. Country and European summaries are calculated from the analytical units before map rendering. Dashed country outlines indicate limited joint climatic support or an absence of in-country model records. Countries outside the analytical domain are shown as geographical context.

## Data sources

| Input | Source and role |
| --- | --- |
| Current climate covariates | [NASA POWER](https://power.larc.nasa.gov/docs/services/api/temporal/daily/), aligned to the study’s crop calendars |
| Future climate changes | [WorldClim CMIP6](https://www.worldclim.org/data/cmip6/cmip6climate.html), ACCESS-CM2 under four SSPs |
| National wheat harvested areas | [FAOSTAT](https://www.fao.org/faostat/en/), 2024 |
| Within-country wheat distribution | [SPAM2020 V2R2](https://www.mapspam.info/data/) |
| Country boundaries | [Eurostat GISCO](https://ec.europa.eu/eurostat/web/gisco/geodata/administrative-units/countries), 2024 |

The manuscript and Supplementary Information provide the observation sources, harmonization rules, fitted-model evaluation and trade analyses. The interactive map focuses on the climate-response analysis in Figure 4. The trade calculations in Figures 3, 5 and 6 are described in the accompanying study.

## Repository contents

This repository provides the static website and precomputed resources used by the browser. The original observations, fitted model files and complete analysis scripts are retained with the study materials. The browser resources include the numerical results needed to draw the maps, populate country summaries and evaluate slider selections. They are publicly accessible with the website.

| File | Purpose |
| --- | --- |
| `index.html` | Page structure, controls and interpretation |
| `styles.css`, `layout.css` | Typography, map layout and responsive presentation |
| `app.js` | Map interaction, country selection and display updates |
| `logic.js` | Summary calculations and response-scale definitions |
| `experiment.js` | Selected-SSP sensitivity calculations and rendering |
| `assets/runtime/` | Map geometry, scenario results and slider resources |

The website runs directly in a current browser. To inspect a local copy, clone the repository and open `index.html`, keeping its folders together. GitHub Pages serves the same static files. No account or server-side computation is required to use the interactive map.

For scientific attribution, refer to *European wheat trade redistributes climate-related deoxynivalenol risk* and identify Figure 4, the selected SSP and any additional slider offsets. A bibliographic citation can be added when the study has a publication record.
