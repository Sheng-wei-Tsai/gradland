import { MDXRemote, type MDXRemoteProps } from 'next-mdx-remote/rsc';

interface Node { type: string; value?: string; children?: Node[] }

// Raw HTML in generated text is nearly always prose such as `<input>` or
// `<your-token>`, so show it as written. Comments are the only thing dropped.
function remarkHtmlAsText() {
  const walk = (node: Node, block: boolean) => {
    node.children = node.children?.flatMap((child): Node[] => {
      if (child.type !== 'html') {
        walk(child, ['blockquote', 'listItem', 'footnoteDefinition'].includes(child.type));
        return [child];
      }
      if (child.value?.startsWith('<!--')) return [];
      const text = { type: 'text', value: child.value };
      return [block ? { type: 'paragraph', children: [text] } : text];
    });
  };
  return (tree: Node) => walk(tree, true);
}

type Options = NonNullable<NonNullable<MDXRemoteProps['options']>['mdxOptions']>;

/**
 * Renders articles written by the content scripts from READMEs and news feeds.
 * Parsed as plain Markdown, not MDX: in MDX a stray `<5ms` or `{x}` from a
 * third-party README fails to compile and takes the whole page down.
 */
export default function GeneratedMarkdown({ source, components, rehypePlugins }: {
  source: string;
  components?: MDXRemoteProps['components'];
  rehypePlugins?: Options['rehypePlugins'];
}) {
  return (
    <MDXRemote
      source={source}
      components={components}
      options={{ mdxOptions: { format: 'md', remarkPlugins: [remarkHtmlAsText], rehypePlugins } }}
    />
  );
}
