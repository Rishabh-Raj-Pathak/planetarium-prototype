import PrimaryCta from '../components/PrimaryCta.jsx'
import { cx } from './util.js'

/* The page's two buttons (Figma Website/Button): the blue primary with smoke inside (PrimaryCta.jsx, shared with the
   rest of the landing pages) and the quiet secondary. Labels only, no arrows, centred on their letters (.pc-label).
   Two sizes and no others: large (40 tall, 20 at the sides) is every button on the page itself; small (32, 12) is for
   the two bars a button sits inside, the nav and the prompt box.
   With `href` the button is a real link. */
// another site opens beside this one, a page of this site opens in place
const away = (href) => (href[0] === '/' ? null : { target: '_blank', rel: 'noreferrer' })

export default function Btn({ kind = 'primary', size = 'lg', href, className, children, ...rest }) {
  if (kind === 'primary') {
    return <PrimaryCta {...rest} href={href} size={size === 'sm' ? 'sm' : undefined} className={cx('hp-pri', className)}>{children}</PrimaryCta>
  }
  const cls = cx('hp-sbtn', size === 'sm' && 'is-sm', className)
  if (href) return <a href={href} {...away(href)} className={cls} {...rest}><span className="pc-label">{children}</span></a>
  return <button type="button" className={cls} {...rest}><span className="pc-label">{children}</span></button>
}
