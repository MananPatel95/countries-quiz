const toggle = document.querySelector('.toggle')
const menu = document.querySelector('#menu')
function setMenu(open) {
  menu.classList.toggle('open', open)
  toggle.setAttribute('aria-expanded', String(open))
  toggle.textContent = open ? '×' : '☰'
}
toggle.onclick = () => setMenu(!menu.classList.contains('open'))
menu.onclick = () => setMenu(false)
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false)
    toggle.focus()
  }
})

const features = document.querySelectorAll('[data-img]')
features.forEach(button => {
  button.onclick = () => {
    features.forEach(item => item.setAttribute('aria-pressed', String(item === button)))
    const screen = document.querySelector('#screen')
    screen.src = '/assets/' + button.dataset.img + '.webp'
    screen.alt = button.querySelector('strong').textContent + ' on iPhone'
  }
})

function shuffle(items) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const swap = result[i]
    result[i] = result[j]
    result[j] = swap
  }
  return result
}

function play(round) {
  const {mode, prompt} = round.dataset
  const places = JSON.parse(document.querySelector('#places').textContent)
  const pool = places.filter(place => mode !== 'country' || place.outline)
  const question = round.querySelector('#question')
  const clue = round.querySelector('#clue')
  const answers = round.querySelector('.answers')
  const feedback = round.querySelector('.feedback')
  const progress = round.querySelector('#progress')
  const next = round.querySelector('.next')
  const capitals = mode === 'capitals'
  const key = capitals ? 'capital' : 'country'
  let deck, index, score

  function start() {
    deck = shuffle(pool).slice(0, 10)
    index = score = 0
    ask()
  }

  function ask() {
    answers.replaceChildren()
    next.hidden = true
    feedback.textContent = ''
    progress.textContent = 'Question ' + (index + 1) + ' of 10 · Score ' + score
    const place = deck[index]
    question.textContent = capitals ? prompt + ' ' + place.country + '?' : prompt
    clue.hidden = capitals
    if (!capitals) {
      clue.src = '/assets/quiz/' + place.code + (mode === 'country' ? '.svg' : '.webp')
      clue.alt = mode === 'country' ? 'Country outline to identify' : 'National flag to identify'
    }
    const others = shuffle(pool.filter(item => item !== place)).slice(0, 3)
    for (const option of shuffle([place, ...others])) {
      const button = document.createElement('button')
      button.textContent = option[key]
      button.onclick = () => {
        const correct = option === place
        if (correct) score++
        else button.className = 'wrong'
        for (const choice of answers.children) {
          choice.disabled = true
          if (choice.textContent === place[key]) choice.className = 'right'
        }
        feedback.textContent = (correct ? 'Correct! ' : 'Not quite. ') +
          place.capital + ' is the capital of ' + place.country + '.'
        progress.textContent = 'Question ' + (index + 1) + ' of 10 · Score ' + score
        next.textContent = index === 9 ? 'See results' : 'Next question'
        next.hidden = false
        next.focus({preventScroll:true})
      }
      answers.append(button)
    }
  }

  next.onclick = () => {
    index++
    if (index < 10) ask()
    else if (index === 10) {
      question.textContent = 'You scored ' + score + ' out of 10'
      progress.textContent = 'Round complete'
      clue.hidden = true
      answers.replaceChildren()
      feedback.textContent = score === 10 ? 'Perfect round!' : 'Play again to practice or try another quiz below.'
      next.textContent = 'Play again'
    } else start()
    question.focus()
  }
  start()
}

const round = document.querySelector('.round')
if (round) play(round)
