"use client";

import { useState } from "react";

export interface AccordionItem {
  id: string;
  title: string;
  body: string;
}

interface AccordionProps {
  items: AccordionItem[];
  defaultOpenIndex?: number;
}

export function Accordion({ items, defaultOpenIndex = 0 }: AccordionProps) {
  const [openIndex, setOpenIndex] = useState<number>(defaultOpenIndex);

  return (
    <div className="vn-accordion">
      {items.map((item, idx) => {
        const isOpen = idx === openIndex;
        return (
          <div key={item.id} className="vn-accordion__item">
            <button
              type="button"
              className="vn-accordion__trigger"
              aria-expanded={isOpen}
              aria-controls={`acc-panel-${item.id}`}
              onClick={() => setOpenIndex(isOpen ? -1 : idx)}
            >
              <span>{item.title}</span>
              <span
                aria-hidden="true"
                style={{
                  fontSize: 20,
                  fontWeight: 300,
                  width: 20,
                  textAlign: "center",
                }}
              >
                {isOpen ? "−" : "+"}
              </span>
            </button>
            {isOpen && (
              <p id={`acc-panel-${item.id}`} className="vn-accordion__body">
                {item.body}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
