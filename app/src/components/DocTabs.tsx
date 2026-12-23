'use client';

import React, { useState } from 'react';

interface TabPanelElementProps {
  'data-docs-tab'?: string;
  children?: React.ReactNode;
}

export default function DocTabs({ children }: { children?: React.ReactNode }) {
  const panels = React.Children.toArray(children).filter(
    (child): child is React.ReactElement<TabPanelElementProps> =>
      React.isValidElement(child) && typeof (child.props as TabPanelElementProps)['data-docs-tab'] === 'string',
  );

  const [active, setActive] = useState(0);
  if (panels.length === 0) return <div className="docs-tabs">{children}</div>;
  const safeActive = Math.min(active, panels.length - 1);

  return (
    <div className="docs-tabs">
      <div className="docs-tabs-bar" role="tablist">
        {panels.map((panel, i) => {
          const label = panel.props['data-docs-tab'] ?? `Tab ${i + 1}`;
          const isSelected = i === safeActive;
          return (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`docs-tab-btn${isSelected ? ' is-active' : ''}`}
              onClick={() => setActive(i)}
            >
              {label}
            </button>
          );
        })}
      </div>
      {panels.map((panel, i) => {
        const label = panel.props['data-docs-tab'] ?? `Tab ${i + 1}`;
        return (
          <div key={label} className="docs-tab-content" role="tabpanel" hidden={i !== safeActive}>
            {panel.props.children}
          </div>
        );
      })}
    </div>
  );
}
