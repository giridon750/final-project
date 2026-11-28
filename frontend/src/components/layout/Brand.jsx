import { appConfig } from '../../config/app.js';
export function Brand({ compact = false }) {
  return <span className="brand">
    <span className="brand-symbol" aria-hidden="true">S</span>
    {!compact && <span>
      {appConfig.name}
      <small>Connecting learning communities</small>
    </span>}
  </span>;
}
