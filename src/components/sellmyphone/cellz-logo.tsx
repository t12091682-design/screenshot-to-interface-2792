import logo from "@/assets/cellz-logo-light.webp.asset.json";

export function CellZLogo() {
  return <img className="cellz-logo" src={logo.url} alt="CellZ" width={900} height={280} fetchPriority="high" />;
}