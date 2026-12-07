/// <reference types="astro/client" />

type DataLayerEvent = Record<string, unknown>;

interface Window {
  dataLayer: DataLayerEvent[];
}
