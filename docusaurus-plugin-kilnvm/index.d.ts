export interface KilnDocusaurusPluginOptions {
  host?: string;
}

export interface DocusaurusHtmlTag {
  tagName: string;
  attributes?: Record<string, string | boolean>;
  innerHTML?: string;
}

export interface DocusaurusPluginResult {
  name: string;
  injectHtmlTags(): {
    headTags?: DocusaurusHtmlTag[];
    preBodyTags?: DocusaurusHtmlTag[];
    postBodyTags?: DocusaurusHtmlTag[];
  };
}

export default function docusaurusPluginKilnvm(
  context: unknown,
  options?: KilnDocusaurusPluginOptions
): DocusaurusPluginResult;
