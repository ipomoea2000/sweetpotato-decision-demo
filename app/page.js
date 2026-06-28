import CardLink from '../components/CardLink';
import Disclaimer from '../components/Disclaimer';

export default function Home() {
  return (
    <>
      <section className="hero">
        <p className="eyebrow">Field-day prototype</p>
        <h1>Consistency Before Automation</h1>
        <p>
          A ground-truthed sweetpotato decision support demonstration. This prototype connects field, greenhouse, weather, and gene-expression research concepts with app-based tools for variety fit, harvest timing, irrigation awareness, and skinning-risk discussion.
        </p>
      </section>
      <Disclaimer />
      <section className="grid">
        <CardLink
          href="/variety-fit"
          title="Variety fit"
          prompt="Which variety best fits this field?"
        >
          Select field N, P, and K levels and view a transparent, rule-based ranking of candidate varieties.
        </CardLink>
        <CardLink
          href="/harvest"
          title="Harvest + irrigation"
          prompt="Predict harvest timing and irrigation need."
        >
          Use NOAA/NWS weather hooks, accumulated growing degree days, and recent rainfall to support harvest and irrigation discussion.
        </CardLink>
        <CardLink
          href="/skinning-risk"
          title="Skinning risk"
          prompt="Estimate skinning resistance during harvest."
        >
          Combine crop age, rainfall, soil moisture, and nutrient-risk flags to estimate a skinning-risk window.
        </CardLink>
      </section>
      <section className="panel" style={{ marginTop: '1.5rem' }}>
        <h2>What makes this “AI-assisted”?</h2>
        <p>
          Version 1 is intentionally transparent: rule-based scoring, weather-driven calculations, and research-based explanation text. It is “AI-assisted” as a decision-support demonstration because it is structured to accept model outputs, validation data, and eventually grower-calibrated records. The app should not be described as a fully trained AI model until trained model parameters replace or supplement the prototype rules.
        </p>
      </section>
    </>
  );
}
