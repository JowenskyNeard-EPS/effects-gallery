import { Controls, Primary, Stories, Title, useOf } from '@storybook/addon-docs/blocks';
import type { EffectInfo } from '../src/lib/effectInfo';

function Tags({ label, items }: { label: string; items: string[] }) {
  return (
    <div className="effect-docs__row">
      <dt>{label}</dt>
      {items.map((item) => (
        <dd key={item} className="effect-docs__tag">
          {item}
        </dd>
      ))}
    </div>
  );
}

/** The docs page of every effect, built from its `effect` parameter. */
export function EffectDocsPage() {
  const { preparedMeta } = useOf('meta', ['meta']);
  const info = preparedMeta.parameters.effect as EffectInfo;

  return (
    <>
      <Title />
      <div className="effect-docs sb-unstyled">
        <p>{info.description}</p>
        <dl>
          <Tags label="Where it applies" items={info.appliesTo} />
          <Tags label="Needs" items={info.needs} />
        </dl>
        <p>
          <strong>Notes:</strong> {info.notes}
        </p>
      </div>
      <Primary />
      <Controls />
      <Stories title="All versions" includePrimary={false} />
    </>
  );
}
