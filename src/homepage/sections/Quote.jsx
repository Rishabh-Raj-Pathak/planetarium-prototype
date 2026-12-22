/* One customer's words between the proof and the vision (Figma 2338:8827 light, 2338:16802 dark). It sits still. */
const EVE = ['M7.984 0c4.402 0 7.984 3.589 7.984 8v1.005h-4.172a3.95 3.95 0 0 1-3.812 2.943A3.945 3.945 0 0 1 4.043 8a3.945 3.945 0 0 1 3.941-3.95 3.95 3.95 0 0 1 3.812 2.945h2.081a5.99 5.99 0 0 0-5.893-4.985A5.985 5.985 0 0 0 2.006 8a5.985 5.985 0 0 0 5.978 5.99c1.15 0 2.268-.33 3.23-.95a5.99 5.99 0 0 0 2.168-2.465l1.81.866a8 8 0 0 1-2.892 3.29A7.94 7.94 0 0 1 7.984 16C3.582 16 0 12.412 0 8s3.582-8 7.984-8ZM6.435 6.878a.835.835 0 0 0-.834.836v.572a.835.835 0 1 0 1.669 0v-.572a.835.835 0 0 0-.835-.836Zm3.097 0a.835.835 0 0 0-.834.836v.572a.835.835 0 1 0 1.668 0v-.572a.835.835 0 0 0-.834-.836Z', 'M35.024 11.239c.044.134.138.203.28.203.141 0 .236-.069.28-.203l2.956-9.014h2.45l-3.194 9.742a2.587 2.587 0 0 1-2.491 1.808 2.59 2.59 0 0 1-2.493-1.808l-3.194-9.742h2.45l2.956 9.014Z', 'M24.247 2.227c3.312 0 5.37 2.4 5.37 5.47v.897h-8.771c.246 1.883 1.678 3.206 3.647 3.206 1.309 0 2.49-.554 3.15-1.704l1.728.826c-.967 1.857-2.723 2.851-4.855 2.851-3.334 0-5.817-2.421-5.817-5.807 0-3.161 2.237-5.74 5.548-5.74Zm-.023 1.995c-1.718 0-2.88 1.115-3.222 2.578h6.363c-.235-1.55-1.455-2.578-3.141-2.578Z', 'M46.63 2.227c3.312 0 5.37 2.4 5.37 5.47v.897h-8.77c.245 1.883 1.677 3.207 3.646 3.207 1.309 0 2.49-.555 3.15-1.705l1.728.827c-.967 1.856-2.724 2.85-4.855 2.85-3.334 0-5.818-2.421-5.818-5.807 0-3.161 2.238-5.74 5.55-5.74Zm-.023 1.995c-1.718 0-2.881 1.115-3.222 2.578h6.363c-.235-1.55-1.456-2.578-3.141-2.578Z']
export default function Quote() {
  return (
    <section className="hp-sec" aria-label="What David Malpass, CMO at Eve, says">
      <div className="hp-frame qt-frame">
        <figure className="qt">
          <span className="qt-mark" aria-hidden="true">“</span>
          <blockquote>With how fast AI lets us release products, if I did one thing right now as a go-to-market leader, it would be adding behavioral twins to every part of my process. Speed only helps if you’re right about the customer.</blockquote>
          <figcaption>
            <img src="/homepage/david-malpass.webp" width="48" height="48" alt="" loading="lazy" decoding="async" />
            <span><span className="qt-name">David Malpass</span><span className="qt-role">CMO at <svg width="52" height="16" viewBox="0 0 52 16" fill="currentColor" fillRule="evenodd" role="img" aria-label="Eve">{EVE.map((d) => <path key={d.slice(0, 9)} d={d} />)}</svg></span></span>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
