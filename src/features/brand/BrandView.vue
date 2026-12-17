<script setup lang="ts">
import LogoMark from '@/components/brand/LogoMark.vue'

interface Logo {
  file: string
  name: string
  use: string
  bg: string
  w: number
  h: number
}

// Cada versión se muestra sobre el fondo para el que fue pensada
const logos: Logo[] = [
  {
    file: 'indulav-logo',
    name: 'Logotipo horizontal',
    use: 'Cabeceras y documentos sobre claro.',
    bg: 'bg-acero-50',
    w: 281,
    h: 64,
  },
  {
    file: 'indulav-logo-reverse',
    name: 'Logotipo en negativo',
    use: 'Sobre verde plano o tinta.',
    bg: 'bg-plano',
    w: 281,
    h: 64,
  },
  {
    file: 'indulav-logo-mono',
    name: 'Logotipo en tinta',
    use: 'Sobre amarillo señal o impresión a una tinta.',
    bg: 'bg-senal',
    w: 281,
    h: 64,
  },
  {
    file: 'indulav-logo-stacked',
    name: 'Logotipo vertical',
    use: 'Etiquetas, empaques y portadas.',
    bg: 'bg-acero-50',
    w: 310,
    h: 150,
  },
  {
    file: 'indulav-logo-stacked-reverse',
    name: 'Vertical en negativo',
    use: 'Pie de página y firmas sobre oscuro.',
    bg: 'bg-plano',
    w: 310,
    h: 150,
  },
  {
    file: 'indulav-monogram-signal',
    name: 'Monograma',
    use: 'Avatares y espacios pequeños.',
    bg: 'bg-tinta',
    w: 64,
    h: 64,
  },
]

const marks = [
  { file: 'indulav-mark', bg: 'bg-acero-50', label: 'Símbolo' },
  { file: 'indulav-mark-reverse', bg: 'bg-plano', label: 'Símbolo en negativo' },
  { file: 'indulav-mark-signal', bg: 'bg-tinta', label: 'Símbolo señal' },
  { file: 'indulav-app-icon', bg: 'bg-acero-100', label: 'Icono de aplicación' },
]

const palette = [
  {
    name: 'Plano',
    hex: '#0B3B3A',
    role: 'Campos grandes de color',
    bg: 'bg-plano',
    text: 'text-acero-50',
  },
  {
    name: 'Señal',
    hex: '#FFC400',
    role: 'La acción y la pieza señalada',
    bg: 'bg-senal',
    text: 'text-tinta',
  },
  {
    name: 'Tinta',
    hex: '#0C1718',
    role: 'Texto y paneles de gestión',
    bg: 'bg-tinta',
    text: 'text-acero-50',
  },
  {
    name: 'Acero',
    hex: '#E7EBEA',
    role: 'Fondo de trabajo',
    bg: 'bg-acero-100',
    text: 'text-tinta',
  },
]

const status = [
  { name: 'Disponible', hex: '#17744A', bg: 'bg-ok' },
  { name: 'Stock bajo', hex: '#9A5900', bg: 'bg-aviso' },
  { name: 'Agotado', hex: '#B3261E', bg: 'bg-peligro' },
]
</script>

<template>
  <div>
    <section class="on-plano bg-plano text-acero-50" aria-labelledby="marca-titulo">
      <div
        class="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-12"
      >
        <div class="lg:col-span-7">
          <h1 id="marca-titulo" class="display text-[clamp(2.6rem,6vw,5.5rem)]">
            Una tuerca, una gota y un punto de señal.
          </h1>
          <p class="mt-6 max-w-xl text-lg text-plano-100">
            InduLav vende la pieza que devuelve la máquina al trabajo. El símbolo junta las dos
            cosas del oficio: la tuerca de la mecánica y el agua de la lavandería.
          </p>
        </div>
        <div class="flex justify-center lg:col-span-5 lg:justify-end">
          <LogoMark :size="220" class="text-acero-50" />
        </div>
      </div>
    </section>

    <section class="bg-acero-100 py-16 md:py-24" aria-labelledby="logos-titulo">
      <div class="mx-auto max-w-7xl px-5 md:px-8">
        <h2 id="logos-titulo" class="display text-4xl md:text-5xl">Logotipos</h2>
        <p class="mt-4 max-w-xl text-tinta-suave">
          Cada versión está pensada para un fondo concreto. Todas son SVG vectoriales con el texto
          convertido a curvas, así que se ven igual en cualquier equipo.
        </p>

        <ul class="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <li
            v-for="logo in logos"
            :key="logo.file"
            class="overflow-hidden rounded-lg border border-acero-300 bg-acero-50"
          >
            <div class="grid h-52 place-items-center px-8" :class="logo.bg">
              <img
                :src="`/brand/${logo.file}.svg`"
                :alt="logo.name"
                :width="logo.w"
                :height="logo.h"
                loading="lazy"
                class="max-h-32 w-auto max-w-full"
                :class="logo.h < 100 && logo.w > 100 ? 'h-14' : ''"
              />
            </div>
            <div class="flex items-start justify-between gap-4 p-4">
              <div>
                <h3 class="display-sm text-base">{{ logo.name }}</h3>
                <p class="mt-1 text-sm text-tinta-suave">{{ logo.use }}</p>
              </div>
              <a
                :href="`/brand/${logo.file}.svg`"
                :download="`${logo.file}.svg`"
                class="shrink-0 rounded-sm text-sm font-semibold underline decoration-2 underline-offset-4 decoration-senal transition-colors hover:decoration-tinta"
              >
                Descargar
              </a>
            </div>
          </li>
        </ul>

        <ul class="mt-5 grid grid-cols-2 gap-5 md:grid-cols-4">
          <li
            v-for="m in marks"
            :key="m.file"
            class="overflow-hidden rounded-lg border border-acero-300 bg-acero-50"
          >
            <div class="grid aspect-square place-items-center" :class="m.bg">
              <img
                :src="`/brand/${m.file}.svg`"
                :alt="m.label"
                width="96"
                height="96"
                loading="lazy"
                class="size-24"
              />
            </div>
            <p class="px-4 py-3 text-sm font-medium">{{ m.label }}</p>
          </li>
        </ul>
      </div>
    </section>

    <section class="bg-acero-50 py-16 md:py-24" aria-labelledby="color-titulo">
      <div class="mx-auto max-w-7xl px-5 md:px-8">
        <h2 id="color-titulo" class="display text-4xl md:text-5xl">Color y tipografía</h2>
        <p class="mt-4 max-w-xl text-tinta-suave">
          Un verde de plano técnico para los campos grandes y un solo amarillo, el de las señales de
          taller, para lo que hay que tocar.
        </p>

        <ul class="mt-10 grid gap-4 md:grid-cols-4">
          <li
            v-for="c in palette"
            :key="c.name"
            class="flex min-h-44 flex-col justify-between rounded-lg border border-tinta/10 p-5"
            :class="[c.bg, c.text]"
          >
            <span class="display-sm text-2xl">{{ c.name }}</span>
            <span>
              <span class="data block text-sm font-medium">{{ c.hex }}</span>
              <span class="mt-1 block text-sm opacity-80">{{ c.role }}</span>
            </span>
          </li>
        </ul>

        <ul class="mt-4 grid gap-4 sm:grid-cols-3">
          <li
            v-for="s in status"
            :key="s.name"
            class="flex items-center gap-3 rounded-lg border border-acero-300 p-4"
          >
            <span class="size-9 rounded-md" :class="s.bg" aria-hidden="true" />
            <span>
              <span class="block text-sm font-semibold">{{ s.name }}</span>
              <span class="data text-xs text-tinta-suave">{{ s.hex }}</span>
            </span>
          </li>
        </ul>

        <div class="mt-14 grid gap-10 lg:grid-cols-3">
          <div>
            <p class="display text-7xl" aria-label="Spectral">Aa</p>
            <h3 class="display-sm mt-4 text-xl">Spectral, para titulares</h3>
            <p class="mt-2 max-w-sm text-tinta-suave">
              Una serif de contraste en peso ligero. Da el tono de un catálogo técnico: sobria,
              precisa y con carácter propio.
            </p>
          </div>
          <div>
            <p class="font-sans text-7xl font-medium" aria-label="Schibsted Grotesk">Aa</p>
            <h3 class="display-sm mt-4 text-xl">Schibsted Grotesk, para la interfaz</h3>
            <p class="mt-2 max-w-sm text-tinta-suave">
              Grotesca clara y neutra para texto corrido, botones y menús.
            </p>
          </div>
          <div>
            <p class="data text-7xl" aria-label="Geist Mono">IL-01</p>
            <h3 class="display-sm mt-4 text-xl">Geist Mono, solo para datos</h3>
            <p class="mt-2 max-w-sm text-tinta-suave">
              Referencias, precios y cantidades. Los números tabulares alinean las columnas del
              inventario.
            </p>
          </div>
        </div>
      </div>
    </section>

    <section class="on-plano bg-plano text-acero-50" aria-labelledby="placa-titulo">
      <div
        class="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-2"
      >
        <div>
          <h2 id="placa-titulo" class="display text-4xl md:text-5xl">
            La placa de servicio y el sello.
          </h2>
          <p class="mt-5 max-w-md text-lg text-plano-100">
            Dos piezas para empaques y facturas: una placa para pegar en la máquina con la
            referencia del repuesto instalado, y un sello de verificación.
          </p>
        </div>
        <div class="grid items-center gap-6 sm:grid-cols-[1.5fr_1fr]">
          <img
            src="/brand/indulav-placa.svg"
            alt="Placa de servicio InduLav"
            width="420"
            height="168"
            loading="lazy"
            class="w-full rounded-md"
          />
          <img
            src="/brand/indulav-sello-reverse.svg"
            alt="Sello InduLav"
            width="200"
            height="200"
            loading="lazy"
            class="mx-auto w-40"
          />
        </div>
      </div>
    </section>
  </div>
</template>
