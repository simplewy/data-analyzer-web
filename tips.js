(function () {
    'use strict';

    const pageTooltip = document.getElementById('context-tip');
    const settings = document.getElementById('settings-dialog');
    const settingsTooltip = document.getElementById('settings-context-tip');
    let tooltip = pageTooltip;
    let active = null;
    let pinned = false;
    let leaveTimer;

    function hide() {
        clearTimeout(leaveTimer);
        if (active) active.removeAttribute('aria-describedby');
        active = null;
        pinned = false;
        tooltip.hidden = true;
    }

    function position() {
        if (!active) return;
        const target = active.getBoundingClientRect();
        const { width, height } = tooltip.getBoundingClientRect();
        const gap = 8;
        const edge = 8;
        const left = (target.left + target.right - width) / 2;
        const below = target.bottom + gap;
        const top = below + height + edge <= document.documentElement.clientHeight
            ? below
            : target.top - gap - height;
        tooltip.style.left = `${Math.max(edge, Math.min(left, document.documentElement.clientWidth - width - edge))}px`;
        tooltip.style.top = `${Math.max(edge, top)}px`;
    }

    function show(button) {
        clearTimeout(leaveTimer);
        if (active !== button) {
            hide();
            active = button;
            tooltip = settings?.contains(button) ? settingsTooltip : pageTooltip;
            tooltip.textContent = button.dataset.tip;
            tooltip.hidden = false;
            button.setAttribute('aria-describedby', tooltip.id);
        }
        position();
    }

    function leave() {
        clearTimeout(leaveTimer);
        if (!pinned && !active?.matches(':focus-visible')) {
            leaveTimer = setTimeout(hide, 160);
        }
    }

    function followFocusOnScroll(event) {
        if (!active) return;
        if (active !== document.activeElement) {
            hide();
            return;
        }

        const { top, bottom, left, right } = active.getBoundingClientRect();
        const scrollArea = event.target instanceof Element && event.target.contains(active)
            ? event.target.getBoundingClientRect()
            : { top: 0, left: 0, bottom: window.innerHeight, right: window.innerWidth };
        if (bottom <= scrollArea.top || top >= scrollArea.bottom || right <= scrollArea.left || left >= scrollArea.right) {
            hide();
        } else {
            position();
        }
    }

    for (const button of document.querySelectorAll('.tip-trigger')) {
        button.addEventListener('pointerenter', (event) => {
            if (event.pointerType === 'mouse') show(button);
        });
        button.addEventListener('pointerleave', () => {
            if (active === button) leave();
        });
        button.addEventListener('focus', () => show(button));
        button.addEventListener('blur', () => {
            if (active === button) hide();
        });
        button.addEventListener('click', () => {
            if (active === button && pinned) {
                hide();
            } else {
                show(button);
                pinned = true;
            }
        });
    }

    for (const bubble of [pageTooltip, settingsTooltip].filter(Boolean)) {
        bubble.addEventListener('pointerenter', () => clearTimeout(leaveTimer));
        bubble.addEventListener('pointerleave', leave);
    }
    document.addEventListener('pointerdown', (event) => {
        if (active && event.target !== active && !tooltip.contains(event.target)) hide();
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && active) hide();
    });
    window.addEventListener('scroll', followFocusOnScroll, true);
    window.addEventListener('resize', position);
    settings?.addEventListener('close', hide);
    document.addEventListener('data-analyzer:localechange', hide);
})();
