<template>
  <teleport to="body">
    <transition name="mp">
      <div v-if="isOpen" class="mp-overlay" @click.self="close">
        <aside class="mp-panel" ref="panelEl" role="dialog" aria-label="The method behind the flashcards">
          <header class="mp-head">
            <span class="sec-label">05 — Why it works</span>
            <button class="btn btn--icon btn--ghost" @click="close">✕</button>
          </header>

          <h2 class="mp-title">The method behind<br />the flashcards</h2>
          <p class="mp-lead">
            RadicalIQ isn't a random pile of characters to memorise. Every screen is
            built on a specific, well-studied principle of how memory actually forms.
          </p>

          <!-- Red pull-quote -->
          <section class="mp-quote">
            <div class="mp-quote__inner">
              <span class="seal">學</span>
              <blockquote>
                Learn the <em>~84 building blocks</em>, and a character stops being
                a picture of fifteen strokes — it becomes a few familiar parts.
              </blockquote>
            </div>
          </section>

          <!-- Principles -->
          <article
            v-for="p in principles"
            :key="p.n"
            :id="`mp-${p.n}`"
            class="mp-principle"
            :class="{ 'mp-principle--active': p.n === target }"
          >
            <span class="mp-principle__n mono">{{ p.n }}</span>
            <div>
              <h3 class="mp-principle__title">{{ p.title }}</h3>
              <p class="mp-principle__idea">{{ p.idea }}</p>

              <div class="mp-principle__block">
                <span class="mp-principle__tag mono">In the app</span>
                <p>{{ p.app }}</p>
              </div>

              <div class="mp-principle__block">
                <span class="mp-principle__tag mono">The science</span>
                <p>{{ p.science }}</p>
              </div>

              <p class="mp-principle__cite mono">{{ p.cite }}</p>
            </div>
          </article>

          <p class="mp-foot mono">Grounded in cognitive psychology · not medical or clinical advice</p>
        </aside>
      </div>
    </transition>
  </teleport>
</template>

<script setup>
import { ref, watch, nextTick, onUnmounted } from 'vue'
import { useMethodPanel } from '../composables/useMethodPanel.js'

const { isOpen, target, close } = useMethodPanel()
// `target` ('01'…'05' or null) drives both the deep-link scroll and the
// highlight marking exactly which fact the tapped card points to.
const panelEl = ref(null)

watch(isOpen, async (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
  if (!open) return
  await nextTick()
  if (target.value) {
    panelEl.value?.querySelector(`#mp-${target.value}`)?.scrollIntoView({ block: 'start' })
  } else {
    panelEl.value?.scrollTo(0, 0)
  }
})

function onKeydown(e) {
  if (e.key === 'Escape' && isOpen.value) close()
}
window.addEventListener('keydown', onKeydown)
onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})

const principles = [
  {
    n: '01',
    title: 'Radicals as building blocks',
    idea:
      'Chinese characters aren\'t random strokes — the overwhelming majority are assembled from a few hundred recurring components (radicals). Learn the ~84 most frequent and you can read most characters as combinations of known parts instead of memorising each as a fresh image.',
    app:
      'The 84 radicals are split into 5 meaning-based groups (Human, Nature, Structural, Tools, Abstract) rather than an alphabetical list, so related pieces are learned as a connected system.',
    science:
      'Working memory operates on “chunks”, not individual elements — grouping raw strokes into a few known units is exactly this. Semantic grouping also aids recall more than a flat list. In second-language Chinese, learners with stronger radical awareness both remember and infer new characters better.',
    cite: 'Miller (1956) · Taft & Chung (1999) · Shen & Ke (2007)',
  },
  {
    n: '02',
    title: 'Vivid image anchors',
    idea:
      'An abstract glyph is hard to hold; a concrete picture is easy. Tying each radical to a vivid image and a functional metaphor gives memory something rich to grab onto.',
    app:
      'Every radical carries an emoji anchor (人 → 🧑, 心 → ❤️, 水 → 💧) plus a systems-style “logic” note (心 = “the CPU”). Both appear at the moment you reveal the meaning — right when the association is being formed.',
    science:
      'The keyword method — pairing foreign vocabulary with a vivid mental image — reliably beats rote repetition. More broadly, the deeper and more meaningfully material is encoded (image, function, association), the stronger the memory trace.',
    cite: 'Atkinson & Raugh (1975) · Craik & Lockhart (1972)',
  },
  {
    n: '03',
    title: 'Recall before reveal',
    idea:
      'The act of retrieving an answer strengthens memory far more than passively re-reading it — even though rereading feels more productive in the moment.',
    app:
      'Flashcards ask you to recall the meaning before you flip the card; the quiz forces a choice among four. You never just look — you always try first.',
    science:
      'The testing effect: learners who were tested remembered markedly more a week later than those who simply restudied, despite feeling less confident. Retrieval is the single most evidence-backed mechanic here.',
    cite: 'Roediger & Karpicke (2006)',
  },
  {
    n: '04',
    title: 'Spaced, not crammed',
    idea:
      'The same amount of study spread over time produces much better long-term retention than the same study massed into one sitting.',
    app:
      'Each radical has a mastery level (0–3), earned through quiz answers, that lengthens the gap before it comes back: seen now → 1 min → 5 min → 1 day. Confident items step back; shaky ones return sooner.',
    science:
      'The spacing effect is one of the most reproducible findings in memory research, from Ebbinghaus\'s forgetting curve to modern meta-analysis across hundreds of experiments.',
    cite: 'Ebbinghaus (1885) · Cepeda, Pashler et al. (2006)',
  },
  {
    n: '05',
    title: 'Shuffled, not sequential',
    idea:
      'Learn in a fixed order and each item quietly becomes the cue for the next — a fragile chain that breaks the moment the order changes. Shuffling forces the brain to retrieve each meaning on its own.',
    app:
      'Both the study deck and the quiz are reshuffled every session, so you never memorise the sequence instead of the characters.',
    science:
      'Interleaving practice improves durable, flexible learning versus blocked practice. It\'s one of Bjork\'s “desirable difficulties”: harder in the moment, better retained.',
    cite: 'Bjork (1994) · Rohrer & Taylor (2007)',
  },
]
</script>

<style lang="scss" scoped>
@use '../styles/main.scss' as *;

.mp-overlay {
  position: fixed;
  inset: 0;
  background: rgba($bg-dark, 0.45);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  z-index: 400;
}

.mp-panel {
  position: absolute;
  top: 0;
  right: 0;
  height: 100%;
  width: min(560px, 100vw);
  background: $bg;
  border-left: 1px solid $rule-strong;
  overflow-y: auto;
  padding: $s6 $s7 $s8;
  box-shadow: -24px 0 80px rgba($bg-dark, 0.25);

  @media (max-width: 600px) { padding: $s5 $s5 $s7; }
}

// Slide + fade
.mp-enter-active, .mp-leave-active {
  transition: opacity 0.25s ease;
  .mp-panel { transition: transform 0.3s cubic-bezier(0.25, 0.8, 0.35, 1); }
}
.mp-enter-from, .mp-leave-to {
  opacity: 0;
  .mp-panel { transform: translateX(100%); }
}

// ── Content ───────────────────────────────────────────────────
.mp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: $s6;
  position: sticky;
  top: -#{$s6};
  margin-top: -#{$s6};
  padding: $s4 0;
  background: rgba($bg, 0.94);
  backdrop-filter: blur(8px);
  z-index: 2;
}

.mp-title {
  @include serif-display;
  font-size: clamp(28px, 5vw, 38px);
  color: $ink;
}

.mp-lead {
  margin-top: $s3;
  font-size: 15px;
  line-height: 1.6;
  color: $ink-soft;
}

.mp-quote {
  @include red-panel;
  border-radius: $r-lg;
  padding: $s6;
  margin-top: $s6;

  &::after { @include inner-frame(8px); }

  &__inner {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    gap: $s4;
  }

  blockquote {
    @include serif-display;
    font-size: 20px;
    line-height: 1.3;
    color: $gold-soft;

    em { color: $gold; font-style: italic; }
  }
}

.mp-principle {
  display: grid;
  grid-template-columns: 36px 1fr;
  gap: $s3;
  padding: $s6 0;
  border-bottom: 1px solid $rule;
  scroll-margin-top: 72px; // clear the sticky head when deep-linked
  transition: background 0.4s ease, border-color 0.4s ease;

  &:first-of-type { margin-top: $s4; border-top: 1px solid $rule; }

  // The exact fact a tapped card points to — singled out on deep-link
  &--active {
    background: rgba($red, 0.05);
    border-radius: $r-md;
    box-shadow: inset 3px 0 0 $red;
    padding-left: $s4;
    margin-left: -#{$s4};

    .mp-principle__n { color: $red; }
    .mp-principle__title { color: $red; }
  }

  &__n { color: $red; padding-top: 5px; }

  &__title {
    @include serif-display;
    font-size: 22px;
    color: $ink;
    margin-bottom: $s2;
  }

  &__idea {
    font-size: 14.5px;
    line-height: 1.6;
    color: $ink;
  }

  &__block {
    margin-top: $s3;

    p { font-size: 13px; line-height: 1.6; color: $ink-soft; margin-top: 2px; }
  }

  &__tag { color: $red; font-size: 10px; }

  &__cite {
    margin-top: $s4;
    font-size: 10px;
    color: $ink-mute;
  }
}

.mp-foot {
  font-size: 10px;
  color: $ink-mute;
  text-align: center;
  padding-top: $s6;
}
</style>
