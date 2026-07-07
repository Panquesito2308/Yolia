import { useTranslation } from "react-i18next";

export default function LanguageSwitcher() {
  const { i18n, t } = useTranslation();

  return (
    <div style={wrapper}>
      <span style={label}>{t("lang.label")}:</span>
      <select
        value={i18n.language}
        onChange={(e) => i18n.changeLanguage(e.target.value)}
        style={select}
      >
        <option value="es">{t("lang.es")}</option>
        <option value="tz">{t("lang.tz")}</option>
      </select>
    </div>
  );
}

const wrapper: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
};

const label: React.CSSProperties = {
  color: "#355844",
  fontWeight: 600,
  fontSize: "14px",
};

const select: React.CSSProperties = {
  border: "1px solid #d8e3da",
  borderRadius: "10px",
  padding: "8px 10px",
  background: "white",
  color: "#355844",
};