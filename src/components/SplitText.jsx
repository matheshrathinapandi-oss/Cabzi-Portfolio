/**
 * Splits a heading into masked words; App.jsx animates every [data-split]
 * (words rise out of their masks with a slight rotation, staggered).
 */
export default function SplitText({ as: Tag = 'h2', children, className = '', ...rest }) {
  const text = String(children)
  const words = text.split(' ')
  return (
    <Tag className={`split ${className}`} data-split aria-label={text} {...rest}>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true">
          <span className="sw"><span className="sw-i">{w}</span></span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  )
}
