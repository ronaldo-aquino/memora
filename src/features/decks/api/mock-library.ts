import { createNewSchedule } from '@/lib/scheduling/scheduler'
import type { Card, ReviewRecord } from './cards-repository'
import type { Deck } from './decks-repository'

type Options = {
  now?: () => Date
}

export type MockLibrary = {
  now: () => Date
  decks: Deck[]
  cards: Card[]
  reviews: ReviewRecord[]
}

const DAY_MS = 24 * 60 * 60 * 1000

const DECKS = [
  [
    'es',
    'Espanhol — Vocabulário essencial',
    'As 1.000 palavras mais frequentes, cada uma com uma frase de exemplo.',
    '#3346D3',
    420,
    38,
    62,
    0,
  ],
  [
    'anat',
    'Anatomia humana: sistema esquelético',
    'Ossos, pontos de referência e articulações para a prova de anatomia do primeiro ano.',
    '#0F7B6C',
    186,
    24,
    48,
    1,
  ],
  ['js', 'Fundamentos de JavaScript', 'Closures, event loop, protótipos e sintaxe moderna.', '#9A5508', 142, 12, 81, 2],
  ['geo', 'Capitais do mundo', 'Todos os países soberanos e suas capitais.', '#24689A', 197, 0, 94, 3],
  [
    'aws',
    'AWS Solutions Architect',
    'Serviços principais, limites e padrões de arquitetura para a prova associate.',
    '#6B46C1',
    260,
    17,
    55,
    5,
  ],
  ['chem', 'Química orgânica: reações', 'Mecanismos, reagentes e reações nomeadas.', '#B23A62', 88, 31, 29, 9],
  ['music', 'Teoria musical básica', 'Intervalos, acordes, escalas e armaduras de clave.', '#5B6B2F', 64, 6, 70, 14],
] as const

const CARDS: Record<string, [string, string][]> = {
  es: [
    ['la ventana', 'a janela — Abre la ventana, por favor.'],
    ['madrugar', 'acordar cedo — Los lunes tengo que madrugar.'],
    ['la sobremesa', 'o tempo de conversa à mesa depois da refeição'],
    ['aprovechar', 'aproveitar ao máximo — Aprovecha el día.'],
    ['echar de menos', 'sentir falta (de alguém ou algo) — Te echo de menos.'],
    ['el desayuno', 'o café da manhã'],
    ['quizás', 'talvez — geralmente seguido do subjuntivo'],
    ['la huelga', 'a greve'],
    ['disfrutar', 'aproveitar, curtir — Disfruto mucho leyendo.'],
    ['el ayuntamiento', 'a prefeitura / a câmara municipal'],
  ],
  anat: [
    ['Escápula', 'A omoplata: osso plano e triangular do ombro.'],
    ['Clavícula', 'Liga o braço ao tronco.'],
    ['Patela', 'A rótula.'],
  ],
  js: [
    ['O que é uma closure?', 'Uma função que lembra as variáveis do escopo onde foi criada.'],
    ['O que o event loop faz?', 'Executa a fila de tarefas quando a pilha de chamadas esvazia.'],
  ],
  geo: [
    ['Brasil', 'Brasília'],
    ['Canadá', 'Ottawa'],
    ['Austrália', 'Camberra'],
  ],
  aws: [['Qual serviço oferece filas gerenciadas?', 'Amazon SQS']],
  chem: [['Reação de Diels-Alder', 'Cicloadição [4+2] entre um dieno e um dienófilo.']],
  music: [
    ['Quantos semitons tem uma quinta justa?', '7'],
    ['Notas da tríade de Dó maior', 'Dó – Mi – Sol'],
    ['Relativa menor de Sol maior', 'Mi menor'],
  ],
}

export function createMockLibrary({ now = () => new Date() }: Options = {}): MockLibrary {
  const today = now()
  return {
    now,
    decks: DECKS.map(([id, title, description, color, cardCount, dueCount, mastery, lastDays]) => ({
      id,
      title,
      description,
      color,
      cardCount,
      dueCount,
      mastery,
      lastStudiedAt: new Date(today.getTime() - lastDays * DAY_MS),
    })),
    reviews: [],
    cards: Object.entries(CARDS).flatMap(([deckId, cards]) =>
      cards.map(([front, back], index) => {
        const createdAt = new Date(today.getTime() - (cards.length - index) * DAY_MS)
        return { id: `${deckId}-${index + 1}`, deckId, front, back, createdAt, schedule: createNewSchedule(createdAt) }
      }),
    ),
  }
}

export function adjustDeckCounts(library: MockLibrary, deckId: string, cards: number, due: number) {
  library.decks = library.decks.map((deck) =>
    deck.id === deckId
      ? { ...deck, cardCount: Math.max(0, deck.cardCount + cards), dueCount: Math.max(0, deck.dueCount + due) }
      : deck,
  )
}
