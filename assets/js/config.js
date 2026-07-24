// ---- Cedar Energy site configuration ----
// EIA API key (free): https://www.eia.gov/opendata/register.php
const EIA_API_KEY = "r1pLHidNskPX5iCsJte8ePqCiSRc8kcw1Qe6iVs5";

// EIA v2 series powering the Midwest retail charts (PADD 2)
const EIA_SERIES = {
  diesel: {
    route: "petroleum/pri/gnd",
    series: "EMD_EPD2D_PTE_R20_DPG",
    canvas: "chart-diesel",
    label: "Midwest No. 2 Diesel, retail",
    color: "#1E4733"
  },
  gasoline: {
    route: "petroleum/pri/gnd",
    series: "EMM_EPMR_PTE_R20_DPG",
    canvas: "chart-gasoline",
    label: "Midwest Regular Gasoline, retail",
    color: "#4A5568"
  },
  propane: {
    route: "petroleum/pri/wfr",
    series: "W_EPLLPA_PRS_R20_DPG",
    canvas: "chart-propane",
    label: "Midwest Residential Propane",
    color: "#A86A2A"
  }
};

// Regional basis tiles: Midwest (PADD 2) retail vs U.S. average, same product
const BASIS_PAIRS = [
  {
    id: "basis-diesel",
    name: "On-Highway Diesel",
    route: "petroleum/pri/gnd",
    regional: "EMD_EPD2D_PTE_R20_DPG",
    national: "EMD_EPD2D_PTE_NUS_DPG"
  },
  {
    id: "basis-gasoline",
    name: "Regular Gasoline",
    route: "petroleum/pri/gnd",
    regional: "EMM_EPMR_PTE_R20_DPG",
    national: "EMM_EPMR_PTE_NUS_DPG"
  },
  {
    id: "basis-propane",
    name: "Residential Propane",
    route: "petroleum/pri/wfr",
    regional: "W_EPLLPA_PRS_R20_DPG",
    national: "W_EPLLPA_PRS_NUS_DPG"
  }
];
