import Icon from './Icon';

/**
 * A layered glass icon: a tilted tile in one market color behind a frosted
 * front pane holding the outline icon. Decorative, like Icon.
 *
 * `tone` is a CSS color, usually one of the market tokens (var(--mk-green)).
 */
export default function GlassIcon({ name, tone = 'var(--accent)', className = 'size-14', iconClassName = 'size-6' }) {
    return (
        <span aria-hidden="true" className={`glass-icon ${className}`} style={{ '--tone': tone }}>
            <span className="glass-icon-back" />
            <span className="glass-icon-front">
                <Icon name={name} className={iconClassName} />
            </span>
        </span>
    );
}
