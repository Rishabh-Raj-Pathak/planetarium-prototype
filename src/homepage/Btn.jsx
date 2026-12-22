import PrimaryCta from '../components/PrimaryCta.jsx'
import { cx } from './util.js'

/* The page's two buttons (Figma Website/Button): the blue primary with smoke inside (PrimaryCta.jsx, shared with the
   rest of the landing pages) and the quiet secondary. Large is 40 tall, small is 32. Labels only, no arrows.
   With `href` the button is a real link. */
export default function Btn({ kind = 'primary', size = 'lg', href, className, children, ...rest }) {
  if (kind === 'primary') {
    return <PrimaryCta {...rest} href={href} size={size === 'sm' ? 'sm' : undefined} className={cx('hp-pri', className)}>{children}</PrimaryCta>
  }
  const cls = cx('hp-sbtn', size === 'sm' && 'is-sm', className)
  if (href) return <a href={href} target="_blank" rel="noreferrer" className={cls} {...rest}>{children}</a>
  return <button type="button" className={cls} {...rest}>{children}</button>
}
