<script>
  /* A person's round mark: the first letter of the name in its middle, `large` where it stands beside the whole name, or an `icon` where there is no name. */
  let { name = '', icon = '', large = false, class: own = '', ...rest } = $props();
</script>

<span class="kit person-mark {own}" class:large aria-hidden="true" {...rest}>{#if icon}{@html icon}{:else}<span>{name.slice(0, 1).toLocaleUpperCase()}</span>{/if}</span>

<style>
  .person-mark {
    display: inline-grid;
    place-items: center;
    flex: none;
    width: 26px;
    height: 26px;
    font-size: var(--urd-text-body);
    font-weight: 600;
    line-height: 1;
    letter-spacing: 0;
    color: var(--urd-color-text);
    background: color-mix(in srgb, var(--urd-color-text) 30%, var(--urd-color-raised));
    border-radius: 50%;
  }

  .person-mark.large {
    width: 40px;
    height: 40px;
    font-size: var(--urd-text-title);
  }

  /* The letter's own box is its capital, so the middle is the letter's */
  .person-mark > span {
    text-box: trim-both cap alphabetic;
  }
</style>
