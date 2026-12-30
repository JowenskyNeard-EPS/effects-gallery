import { duration, easing, scales, themeColors } from '../tokens/generated/tokens';
import './TokenTables.css';

export function ColorTokens() {
  return (
    <ul className="token-colors">
      {Object.keys(themeColors.light).map((name) => (
        <li key={name}>
          <span
            className="token-colors__swatch"
            style={{ background: `var(--color-${name})` }}
          />
          <code>--color-{name}</code>
        </li>
      ))}
    </ul>
  );
}

function TokenTable({ rows }: { rows: [name: string, value: string][] }) {
  return (
    <table className="token-table">
      <thead>
        <tr>
          <th scope="col">Token</th>
          <th scope="col">Value</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, value]) => (
          <tr key={name}>
            <td>
              <code>{name}</code>
            </td>
            <td>{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function ScaleTokens() {
  const rows = Object.entries(scales).flatMap(([group, values]) =>
    Object.entries(values).map(([key, value]): [string, string] => [
      `--${group}-${key}`,
      value,
    ]),
  );
  return <TokenTable rows={rows} />;
}

export function MotionTokens() {
  const rows: [string, string][] = [
    ...Object.entries(duration).map(([key, value]): [string, string] => [
      `--duration-${key}`,
      `${value}s`,
    ]),
    ...Object.entries(easing).map(([key, points]): [string, string] => [
      `--ease-${key}`,
      `cubic-bezier(${points.join(', ')})`,
    ]),
  ];
  return <TokenTable rows={rows} />;
}
