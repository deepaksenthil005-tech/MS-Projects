import type { DocViewKitViewerElement } from "@docviewkit/viewer";

declare global {
  namespace React {
    namespace JSX {
      interface IntrinsicElements {
        "docviewkit-viewer": React.DetailedHTMLProps<
          React.HTMLAttributes<DocViewKitViewerElement>,
          DocViewKitViewerElement
        > & {
          class?: string;
          theme?: "auto" | "light" | "dark";
        };
      }
    }
  }

  namespace JSX {
    interface IntrinsicElements {
      "docviewkit-viewer": React.DetailedHTMLProps<
        React.HTMLAttributes<DocViewKitViewerElement>,
        DocViewKitViewerElement
      > & {
        class?: string;
        theme?: "auto" | "light" | "dark";
      };
    }
  }
}

export {};
