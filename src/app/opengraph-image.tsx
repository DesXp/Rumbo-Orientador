import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";
export const alt =
  "Rumbo · Orientación vocacional gratuita y sin registro para secundaria y familias en Perú";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0E1117",
          color: "#FDFBF7",
          padding: "56px 64px",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                backgroundColor: "#D94B1E",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                fontWeight: 800,
                color: "#FDFBF7",
              }}
            >
              R
            </div>
            <div style={{ fontSize: "28px", fontWeight: 800 }}>
              Rumbo · Perú
            </div>
          </div>
          <div
            style={{
              fontSize: "20px",
              fontWeight: 700,
              color: "#8FE0B7",
              backgroundColor: "#171C26",
              border: "1px solid #2A3446",
              borderRadius: "9999px",
              padding: "10px 22px",
            }}
          >
            Gratis · Sin registro
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.025em",
              maxWidth: "960px",
            }}
          >
            Descubre 3 caminos reales después del colegio
          </div>
          <div
            style={{
              fontSize: "26px",
              lineHeight: 1.4,
              color: "#D6D0C4",
              maxWidth: "920px",
            }}
          >
            Carreras universitarias y técnicas de 3 años en Perú, costos referenciales en soles y guía práctica para conversar en familia.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "18px",
            fontSize: "20px",
            fontWeight: 700,
          }}
        >
          <div
            style={{
              backgroundColor: "#157A4B",
              color: "#FDFBF7",
              borderRadius: "12px",
              padding: "12px 22px",
            }}
          >
            40 carreras oficiales
          </div>
          <div
            style={{
              backgroundColor: "#171C26",
              color: "#FDFBF7",
              border: "1px solid #2A3446",
              borderRadius: "12px",
              padding: "12px 22px",
            }}
          >
            33 con opción pública sin pensión
          </div>
          <div
            style={{
              backgroundColor: "#D94B1E",
              color: "#FDFBF7",
              borderRadius: "12px",
              padding: "12px 22px",
            }}
          >
            2 min · Modo Familia
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
