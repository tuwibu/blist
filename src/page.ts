// String.raw keeps regex backslashes intact; the page must not contain backticks or ${.
export const PAGE = String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>BIN Lookup</title>
<link rel="icon" href="data:,">
<style>
*, ::before, ::after { box-sizing: border-box; margin: 0; }
[hidden] { display: none !important; }
body {
	margin: 0 auto;
	padding: 3em 1em;
	max-width: 46em;
	font: 16px/1.5 -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
	color: #24292e;
	background: #fff;
	-webkit-font-smoothing: antialiased;
}
a { color: #0366d6; text-decoration: none; }
a:hover { text-decoration: underline; }

.input-row {
	display: grid;
	grid-template-columns: 400px 100px;
	gap: 15px;
	justify-content: center;
	margin: 50px auto 20px;
}
.iin {
	width: 100%;
	padding: 0.3em 0.5em;
	font: 1.6em 'Courier New', monospace;
	text-align: center;
	color: inherit;
	background: #fff;
	border: 0;
	border-bottom: 1px solid #ccc;
	border-radius: 0;
	outline: none;
	appearance: none;
	transition: border-color 0.2s;
}
.iin:focus { border-color: #0078ff; }
.submit {
	padding: 10px 20px;
	font: inherit;
	font-size: 14px;
	font-weight: 500;
	color: #fff;
	background: #0078ff;
	border: 0;
	cursor: pointer;
}
.submit:hover { background: #6b76ff; }
.submit:focus-visible { outline: 2px solid #24292e; outline-offset: 2px; }
.status { min-height: 1.5em; font-size: 0.85em; text-align: center; color: #666; }
.status.error { color: #c62828; }

.result, .result ul { list-style: none; padding: 0; }
.result { margin-top: 3em; columns: auto 9em; column-gap: 5em; }
.result > li { padding: 0.75em 0; break-inside: avoid; }
.result h2, .result h3 {
	font-weight: 300;
	line-height: 1.15;
	text-transform: uppercase;
	color: #666;
}
.result h2 { font-size: 0.75em; }
.result h3 { font-size: 0.6em; }
.result p { margin-top: 0.1em; overflow-wrap: anywhere; }
.result .small { font-size: 0.75em; }
.number ul { display: flex; gap: 2em; padding-top: 0.5em; }
.scheme p { text-transform: capitalize; }
.choice span { font-weight: 300; color: #bbb; }
.choice span.selected { font-weight: inherit; color: inherit; }

@media (max-width: 600px) {
	.input-row { grid-template-columns: 100%; }
}
</style>
</head>
<body>
<form>
	<div class="input-row">
		<input class="iin" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" placeholder="4571 7360" aria-label="BIN / IIN" autofocus>
		<button class="submit">Lookup</button>
	</div>
	<p class="status" role="status"></p>
</form>

<ul class="result" hidden>
	<li class="scheme"><h2>Scheme / network</h2><p></p></li>
	<li class="brand"><h2>Brand</h2><p></p></li>
	<li class="number">
		<h2>Card number</h2>
		<ul>
			<li class="length"><h3>Length</h3><p></p></li>
			<li class="luhn"><h3>LUHN</h3><p class="choice"><span data-value="true">Yes</span> <span>/</span> <span data-value="false">No</span></p></li>
		</ul>
	</li>
	<li class="type"><h2>Type</h2><p class="choice"><span data-value="debit">Debit</span> <span>/</span> <span data-value="credit">Credit</span></p></li>
	<li class="prepaid"><h2>Prepaid</h2><p class="choice"><span data-value="true">Yes</span> <span>/</span> <span data-value="false">No</span></p></li>
	<li class="country"><h2>Country</h2><p class="name"></p><p class="geo small"></p></li>
	<li class="bank"><h2>Bank</h2><p class="name"></p><p class="url small"><a target="_blank" rel="noopener noreferrer"></a></p><p class="phone small"></p></li>
</ul>

<script>
const $ = (selector) => document.querySelector(selector)
const form = $('form')
const field = $('.iin')
const status = $('.status')
const result = $('.result')
let pending = null

const toBin = (text) => text.replace(/\D/g, '').slice(0, 8)
const format = (bin) => bin.replace(/(\d{4})(?=\d)/, '$1 ')

function setStatus(message, isError) {
	status.textContent = message
	status.classList.toggle('error', Boolean(isError))
}

function setText(selector, value) {
	$(selector).textContent = value ?? '?'
}

function setOptional(selector, value) {
	const el = $(selector)
	el.hidden = value == null || value === ''
	el.textContent = value ?? ''
}

function setChoice(selector, value) {
	for (const option of document.querySelectorAll(selector + ' [data-value]')) {
		option.classList.toggle('selected', option.dataset.value === String(value))
	}
}

function setBankUrl(url) {
	let href = null
	try {
		href = url ? new URL('https://' + url.replace(/^https?:\/\//i, '')).href : null
	} catch {}
	$('.bank .url').hidden = !href
	if (href) {
		$('.bank a').href = href
		$('.bank a').textContent = url
	}
}

function render(card) {
	const number = card.number ?? {}
	const country = card.country ?? {}
	const bank = card.bank ?? {}

	setText('.scheme p', card.scheme)
	setText('.brand p', card.brand)
	setChoice('.type', card.type)
	setChoice('.prepaid', card.prepaid)

	$('.length').hidden = number.length == null
	$('.luhn').hidden = number.luhn == null
	$('.number').hidden = number.length == null && number.luhn == null
	setText('.length p', number.length)
	setChoice('.luhn', number.luhn)

	setText('.country .name', country.name && [country.emoji, country.name].filter(Boolean).join(' '))
	setOptional('.country .geo', country.latitude == null || country.longitude == null
		? null
		: '(latitude: ' + country.latitude + ', longitude: ' + country.longitude + ')')

	setText('.bank .name', bank.name && [bank.name, bank.city].filter(Boolean).join(', '))
	setBankUrl(bank.url)
	setOptional('.bank .phone', bank.phone)

	result.hidden = false
}

async function lookup() {
	pending?.abort()
	result.hidden = true

	const bin = toBin(field.value)
	if (bin.length < 6) return setStatus('Enter at least 6 digits', true)

	const request = (pending = new AbortController())
	setStatus('Looking up...')
	try {
		const res = await fetch('/api/' + bin, { signal: request.signal })
		const body = await res.json()
		if (!res.ok) return setStatus(body.error, true)
		render(body)
		setStatus('')
	} catch (err) {
		if (!request.signal.aborted) setStatus('Something went wrong', true)
	}
}

field.addEventListener('input', () => {
	const digitsBeforeCaret = toBin(field.value.slice(0, field.selectionStart)).length
	field.value = format(toBin(field.value))
	const caret = digitsBeforeCaret + (digitsBeforeCaret > 4 ? 1 : 0)
	field.setSelectionRange(caret, caret)
})

field.addEventListener('paste', (event) => {
	event.preventDefault()
	const text = event.clipboardData.getData('text')
	// First card-like run of digits, so labels or further lines in the clipboard are ignored.
	field.value = format(toBin(text.match(/\d(?:[ -]?\d){5,}/)?.[0] ?? text))
	lookup()
})

form.addEventListener('submit', (event) => {
	event.preventDefault()
	lookup()
})
</script>
</body>
</html>`
