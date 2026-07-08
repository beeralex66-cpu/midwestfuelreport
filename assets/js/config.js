// ---- Site configuration ----
// EIA API key: register free at https://www.eia.gov/opendata/register.php
// then paste the key between the quotes below and redeploy.
const EIA_API_KEY = "r1pLHidNskPX5iCsJte8ePqCiSRc8kcw1Qe6iVs5";

// EIA v2 series powering the Midwest retail charts (PADD 2)
const EIA_SERIES = {
  diesel: {
    route: "petroleum/pri/gnd",
    series: "EMD_EPD2D_PTE_R20_DPG",
    canvas: "chart-diesel",
    label: "Midwest No. 2 Diesel, retail",
    color: "#16325C"
  },
  gasoline: {
    route: "petroleum/pri/gnd",
    series: "EMM_EPMR_PTE_R20_DPG",
    canvas: "chart-gasoline",
    label: "Midwest Regular Gasoline, retail",
    color: "#2E5FA3"
  },
  propane: {
    route: "petroleum/pri/wfr",
    series: "W_EPLLPA_PRS_R20_DPG",
    canvas: "chart-propane",
    label: "Midwest Residential Propane",
    color: "#3D7A1F"
  }
};
