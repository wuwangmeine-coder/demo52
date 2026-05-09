<template>
  <div class="feedback" :class="[`feedback--${size}`, { 'feedback--readonly': readonly }]">
    <label
      v-for="option in feedbackOptions"
      :key="option.value"
      :class="[option.type, { 'is-selected': !readonly && modelValue === option.value }]"
    >
      <input
        v-if="!readonly"
        type="radio"
        name="feedback"
        :value="option.value"
        :checked="modelValue === option.value"
        @change="handleChange(option.value)"
      />
      <div class="face-wrapper" :class="{ 'face-wrapper--active': isActive(option.value) }">
        <svg v-if="option.hasEyes" class="eye left">
          <use href="#icon-eye" />
        </svg>
        <svg v-if="option.hasEyes" class="eye right">
          <use href="#icon-eye" />
        </svg>
        <svg v-if="option.hasMouth" class="mouth">
          <use href="#icon-mouth" />
        </svg>
      </div>
    </label>
  </div>

  <svg style="display: none;" xmlns="http://www.w3.org/2000/svg">
    <symbol id="icon-eye" viewBox="0 0 7 4">
      <path d="M1,1 C1.83333333,2.16666667 2.66666667,2.75 3.5,2.75 C4.33333333,2.75 5.16666667,2.16666667 6,1"></path>
    </symbol>
    <symbol id="icon-mouth" viewBox="0 0 18 7">
      <path d="M1,5.5 C3.66666667,2.5 6.33333333,1 9,1 C11.6666667,1 14.3333333,2.5 17,5.5"></path>
    </symbol>
  </svg>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: [Number, String],
    default: null
  },
  readonly: {
    type: Boolean,
    default: false
  },
  size: {
    type: String,
    default: 'medium',
    validator: (value) => ['small', 'medium', 'large'].includes(value)
  }
})

const emit = defineEmits(['update:modelValue', 'change'])

const feedbackOptions = computed(() => [
  { value: 1, type: 'angry', hasEyes: true, hasMouth: true },
  { value: 2, type: 'sad', hasEyes: true, hasMouth: true },
  { value: 3, type: 'ok', hasEyes: false, hasMouth: false },
  { value: 4, type: 'good', hasEyes: true, hasMouth: true },
  { value: 5, type: 'happy', hasEyes: true, hasMouth: false }
])

function isActive(value) {
  return props.modelValue === value
}

function handleChange(value) {
  if (!props.readonly) {
    emit('update:modelValue', value)
    emit('change', value)
  }
}
</script>

<style scoped>
.feedback {
  --normal: #414052;
  --normal-shadow: #313140;
  --normal-shadow-top: #4c4b60;
  --normal-mouth: #2e2e3d;
  --normal-eye: #282734;
  --active: #f8da69;
  --active-shadow: #f4b555;
  --active-shadow-top: #fff6d3;
  --active-mouth: #f05136;
  --active-eye: #313036;
  --active-tear: #76b5e7;
  --active-shadow-angry: #e94f1d;
  --hover: #454456;
  --hover-shadow-top: #59586b;

  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  align-items: center;
}

.feedback--small {
  gap: 10px;
}

.feedback--small .face-wrapper,
.feedback--small label input {
  width: 28px !important;
  height: 28px !important;
}

.feedback--small .face-wrapper svg,
.feedback--small .face-wrapper:before,
.feedback--small .face-wrapper:after {
  transform: scale(0.7);
  transform-origin: center;
}

.feedback--medium {
  gap: 16px;
}

.feedback--large {
  gap: 20px;
}

.feedback--large .face-wrapper,
.feedback--large label input {
  width: 52px !important;
  height: 52px !important;
}

.feedback--large .face-wrapper svg,
.feedback--large .face-wrapper:before,
.feedback--large .face-wrapper:after {
  transform: scale(1.3);
  transform-origin: center;
}

.feedback label {
  position: relative;
  transition: transform 0.3s;
  cursor: pointer;
}

.feedback--readonly label {
  cursor: default;
}

.feedback label:hover:not(.feedback--readonly *) {
  transform: scale(1.08);
}

.feedback--readonly label:hover {
  transform: none;
}

.feedback label input {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  outline: none;
  border: none;
  display: block;
  position: absolute;
  width: 40px;
  height: 40px;
  left: 0;
  top: 0;
  margin: 0;
  padding: 0;
  border-radius: 50%;
  background: var(--sb, var(--normal));
  box-shadow:
    inset 3px -3px 4px var(--sh, var(--normal-shadow)),
    inset -1px 1px 2px var(--sht, var(--normal-shadow-top));
  transition:
    background 0.4s,
    box-shadow 0.4s,
    transform 0.3s;
  -webkit-tap-highlight-color: transparent;
  z-index: 1;
}

.face-wrapper {
  width: 40px;
  height: 40px;
  position: relative;
  transform: perspective(240px) translateZ(4px);
  border-radius: 50%;
  background: var(--sb, var(--normal));
  box-shadow:
    inset 3px -3px 4px var(--sh, var(--normal-shadow)),
    inset -1px 1px 2px var(--sht, var(--normal-shadow-top));
  transition: background 0.4s, box-shadow 0.4s;
}

.face-wrapper--active {
  --sb: var(--active);
  --sh: var(--active-shadow);
  --sht: var(--active-shadow-top);
  --m: var(--active-mouth);
  --e: var(--active-eye);
  -webkit-animation: shake 0.8s linear forwards;
  animation: shake 0.8s linear forwards;
}

.feedback label input:checked {
  --sb: var(--active);
  --sh: var(--active-shadow);
  --sht: var(--active-shadow-top);
}

.feedback label input:checked + .face-wrapper {
  --m: var(--active-mouth);
  --e: var(--active-eye);
  -webkit-animation: shake 0.8s linear forwards;
  animation: shake 0.8s linear forwards;
}

.feedback label input:not(:checked):hover {
  --sb: var(--hover);
  --sht: var(--hover-shadow-top);
}

.feedback label input:not(:checked):active {
  transform: scale(0.925);
}

.face-wrapper svg,
.face-wrapper:before,
.face-wrapper:after {
  display: block;
  position: absolute;
  left: var(--l, 9px);
  top: var(--t, 13px);
  width: var(--w, 8px);
  height: var(--h, 1px);
  transform: rotate(var(--r, 0deg)) scale(var(--sc, 1)) translateZ(0);
}

.face-wrapper svg {
  fill: none;
  stroke: var(--s);
  stroke-width: 1.5px;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: stroke 0.4s;
}

.face-wrapper svg.eye {
  --s: var(--e, var(--normal-eye));
  --t: 17px;
  --w: 7px;
  --h: 4px;
}

.face-wrapper svg.eye.right {
  --l: 23px;
}

.face-wrapper svg.mouth {
  --s: var(--m, var(--normal-mouth));
  --l: 11px;
  --t: 23px;
  --w: 18px;
  --h: 7px;
}

.face-wrapper:before,
.face-wrapper:after {
  content: "";
  z-index: var(--zi, 1);
  border-radius: var(--br, 1px);
  background: var(--b, var(--e, var(--normal-eye)));
  transition: background 0.4s;
}

.feedback label.angry {
  --step-1-rx: -24deg;
  --step-1-ry: 20deg;
  --step-2-rx: -24deg;
  --step-2-ry: -20deg;
}

.feedback label.angry .face-wrapper:before {
  --r: 20deg;
}

.feedback label.angry .face-wrapper:after {
  --l: 23px;
  --r: -20deg;
}

.feedback label.angry .face-wrapper svg.eye {
  stroke-dasharray: 4.55;
  stroke-dashoffset: 8.15;
}

.feedback label.angry input:checked {
  -webkit-animation: angry 1s linear;
  animation: angry 1s linear;
}

.feedback label.angry input:checked + .face-wrapper:before {
  --middle-y: -2px;
  --middle-r: 22deg;
  -webkit-animation: toggle 0.8s linear forwards;
  animation: toggle 0.8s linear forwards;
}

.feedback label.angry input:checked + .face-wrapper:after {
  --middle-y: 1px;
  --middle-r: -18deg;
  -webkit-animation: toggle 0.8s linear forwards;
  animation: toggle 0.8s linear forwards;
}

.feedback label.sad {
  --step-1-rx: 20deg;
  --step-1-ry: -12deg;
  --step-2-rx: -18deg;
  --step-2-ry: 14deg;
}

.feedback label.sad .face-wrapper:before,
.feedback label.sad .face-wrapper:after {
  --b: var(--active-tear);
  --sc: 0;
  --w: 5px;
  --h: 5px;
  --t: 15px;
  --br: 50%;
}

.feedback label.sad .face-wrapper:after {
  --l: 25px;
}

.feedback label.sad .face-wrapper svg.eye {
  --t: 16px;
}

.feedback label.sad .face-wrapper svg.mouth {
  --t: 24px;
  stroke-dasharray: 9.5;
  stroke-dashoffset: 33.25;
}

.feedback label.sad input:checked + .face-wrapper:before,
.feedback label.sad input:checked + .face-wrapper:after {
  -webkit-animation: tear 0.6s linear forwards;
  animation: tear 0.6s linear forwards;
}

.feedback label.ok {
  --step-1-rx: 4deg;
  --step-1-ry: -22deg;
  --step-1-rz: 6deg;
  --step-2-rx: 4deg;
  --step-2-ry: 22deg;
  --step-2-rz: -6deg;
}

.feedback label.ok .face-wrapper:before {
  --l: 12px;
  --t: 17px;
  --h: 4px;
  --w: 4px;
  --br: 50%;
  box-shadow: 12px 0 0 var(--e, var(--normal-eye));
}

.feedback label.ok .face-wrapper:after {
  --l: 13px;
  --t: 26px;
  --w: 14px;
  --h: 2px;
  --br: 1px;
  --b: var(--m, var(--normal-mouth));
}

.feedback label.ok input:checked + .face-wrapper:before {
  --middle-s-y: 0.35;
  -webkit-animation: toggle 0.2s linear forwards;
  animation: toggle 0.2s linear forwards;
}

.feedback label.ok input:checked + .face-wrapper:after {
  --middle-s-x: 0.5;
  -webkit-animation: toggle 0.7s linear forwards;
  animation: toggle 0.7s linear forwards;
}

.feedback label.good {
  --step-1-rx: -14deg;
  --step-1-rz: 10deg;
  --step-2-rx: 10deg;
  --step-2-rz: -8deg;
}

.feedback label.good .face-wrapper:before {
  --b: var(--m, var(--normal-mouth));
  --w: 5px;
  --h: 5px;
  --br: 50%;
  --t: 22px;
  --zi: 0;
  opacity: 0.5;
  box-shadow: 16px 0 0 var(--b);
  filter: blur(2px);
}

.feedback label.good .face-wrapper:after {
  --sc: 0;
}

.feedback label.good .face-wrapper svg.eye {
  --t: 15px;
  --sc: -1;
  stroke-dasharray: 4.55;
  stroke-dashoffset: 8.15;
}

.feedback label.good .face-wrapper svg.mouth {
  --t: 22px;
  --sc: -1;
  stroke-dasharray: 13.3;
  stroke-dashoffset: 23.75;
}

.feedback label.good input:checked + .face-wrapper svg.mouth {
  --middle-y: 1px;
  --middle-s: -1;
  -webkit-animation: toggle 0.8s linear forwards;
  animation: toggle 0.8s linear forwards;
}

.feedback label.happy .face-wrapper {
  --step-1-rx: 18deg;
  --step-1-ry: 24deg;
  --step-2-rx: 18deg;
  --step-2-ry: -24deg;
}

.feedback label.happy .face-wrapper:before {
  --sc: 0;
}

.feedback label.happy .face-wrapper:after {
  --b: var(--m, var(--normal-mouth));
  --l: 11px;
  --t: 23px;
  --w: 18px;
  --h: 8px;
  --br: 0 0 8px 8px;
}

.feedback label.happy .face-wrapper svg.eye {
  --t: 14px;
  --sc: -1;
}

.feedback label.happy input:checked + .face-wrapper:after {
  --middle-s-x: 0.95;
  --middle-s-y: 0.75;
  -webkit-animation: toggle 0.8s linear forwards;
  animation: toggle 0.8s linear forwards;
}

@-webkit-keyframes shake {
  30% {
    transform: perspective(240px) rotateX(var(--step-1-rx, 0deg))
      rotateY(var(--step-1-ry, 0deg)) rotateZ(var(--step-1-rz, 0deg))
      translateZ(10px);
  }
  60% {
    transform: perspective(240px) rotateX(var(--step-2-rx, 0deg))
      rotateY(var(--step-2-ry, 0deg)) rotateZ(var(--step-2-rz, 0deg))
      translateZ(10px);
  }
  100% {
    transform: perspective(240px) translateZ(4px);
  }
}

@keyframes shake {
  30% {
    transform: perspective(240px) rotateX(var(--step-1-rx, 0deg))
      rotateY(var(--step-1-ry, 0deg)) rotateZ(var(--step-1-rz, 0deg))
      translateZ(10px);
  }
  60% {
    transform: perspective(240px) rotateX(var(--step-2-rx, 0deg))
      rotateY(var(--step-2-ry, 0deg)) rotateZ(var(--step-2-rz, 0deg))
      translateZ(10px);
  }
  100% {
    transform: perspective(240px) translateZ(4px);
  }
}

@-webkit-keyframes tear {
  0% {
    opacity: 0;
    transform: translateY(-2px) scale(0) translateZ(0);
  }
  50% {
    transform: translateY(12px) scale(0.6, 1.2) translateZ(0);
  }
  20%,
  80% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateY(24px) translateX(4px) rotateZ(-30deg) scale(0.7, 1.1)
      translateZ(0);
  }
}

@keyframes tear {
  0% {
    opacity: 0;
    transform: translateY(-2px) scale(0) translateZ(0);
  }
  50% {
    transform: translateY(12px) scale(0.6, 1.2) translateZ(0);
  }
  20%,
  80% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateY(24px) translateX(4px) rotateZ(-30deg) scale(0.7, 1.1)
      translateZ(0);
  }
}

@-webkit-keyframes toggle {
  50% {
    transform: translateY(var(--middle-y, 0))
      scale(
        var(--middle-s-x, var(--middle-s, 1)),
        var(--middle-s-y, var(--middle-s, 1))
      )
      rotate(var(--middle-r, 0deg));
  }
}

@keyframes toggle {
  50% {
    transform: translateY(var(--middle-y, 0))
      scale(
        var(--middle-s-x, var(--middle-s, 1)),
        var(--middle-s-y, var(--middle-s, 1))
      )
      rotate(var(--middle-r, 0deg));
  }
}

@-webkit-keyframes angry {
  40% {
    background: var(--active);
  }
  45% {
    box-shadow:
      inset 3px -3px 4px var(--active-shadow),
      inset 0 8px 10px var(--active-shadow-angry);
  }
}

@keyframes angry {
  40% {
    background: var(--active);
  }
  45% {
    box-shadow:
      inset 3px -3px 4px var(--active-shadow),
      inset 0 8px 10px var(--active-shadow-angry);
  }
}
</style>
