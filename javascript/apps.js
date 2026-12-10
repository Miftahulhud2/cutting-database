let sizes = ['S', 'M']
let rows = 1
let nextId = 1

function inputCell(value = '', placeholder = '') {
	const input = document.createElement('input')
	input.type = 'text'
	input.value = value
	input.placeholder = placeholder
	input.className = 'number-cell'
	return input
}

function makeHeader() {
	const head = document.getElementById('tableHead')
	head.innerHTML = ''

	const top = document.createElement('tr')

	const fixed = document.createElement('th')
	fixed.rowSpan = 2
	fixed.className = 'fixed-col'
	fixed.textContent = 'Jumlah Patokan'

	const no = document.createElement('th')
	no.colSpan = 2
	no.textContent = 'No Patokan'

	const numHead = document.createElement('th')
	numHead.rowSpan = 2
	numHead.className = 'no-print row-no-head'
	numHead.textContent = '#'

	top.append(numHead, fixed, no)

	sizes.forEach((size, index) => {
		const th = document.createElement('th')
		th.rowSpan = 2
		th.className = 'group-head'

		const wrap = document.createElement('div')
		wrap.style.display = 'flex'
		wrap.style.gap = '5px'
		wrap.style.alignItems = 'center'

		const name = document.createElement('input')
		name.value = size
		name.setAttribute('aria-label', 'Nama ukuran')

		name.addEventListener('input', () => {
			sizes[index] = name.value
		})

		const del = document.createElement('button')
		del.className = 'small danger no-print'
		del.type = 'button'
		del.textContent = '×'
		del.title = 'Hapus ukuran'
		del.onclick = () => deleteSize(index)

		wrap.append(name, del)
		th.append(wrap)
		top.append(th)
	})

	const action = document.createElement('th')
	action.rowSpan = 2
	action.className = 'no-print'
	action.textContent = 'Aksi'

	top.append(action)

	const sub = document.createElement('tr')

	;['No Awal', 'No Akhir'].forEach((x) => {
		const th = document.createElement('th')
		th.textContent = x
		th.className = 'subhead'
		sub.append(th)
	})

	head.append(top, sub)
}

function makeRow() {
	const tr = document.createElement('tr')
	tr.dataset.rowId = nextId++

	// Penanda nomor baris (angka diisi otomatis lewat CSS counter)
	const noTd = document.createElement('td')
	noTd.className = 'no-print row-no'
	noTd.title = 'Nomor baris'
	tr.append(noTd)

	// Jm dan No Patokan
	tr.append(makeTd(inputCell('', 'Jm')))
	tr.append(makeTd(inputCell('', 'No awal')))
	tr.append(makeTd(inputCell('', 'No akhir')))

	// Satu kolom Nomor untuk setiap ukuran
	sizes.forEach(() => {
		tr.append(makeTd(inputCell('', 'Masukkan nomor')))
	})

	// Tombol hapus baris
	const td = document.createElement('td')
	td.className = 'no-print'

	const del = document.createElement('button')
	del.className = 'small danger row-delete'
	del.textContent = 'Hapus'

	del.onclick = () => {
		tr.remove()
		updateStatus()
	}

	td.append(del)
	tr.append(td)

	return tr
}

function makeTd(input) {
	const td = document.createElement('td')
	td.append(input)
	return td
}

// Tambah baris
function addRow() {
	document.getElementById('tableBody').append(makeRow())
	rows++
	updateStatus()
}

// Tambah ukuran
function addSize() {
	sizes.push('Ukuran ' + (sizes.length + 1))
	rebuildTable()
}

// Hapus ukuran
function deleteSize(index) {
	if (sizes.length <= 1) {
		alert('Minimal harus ada satu kolom ukuran.')
		return
	}

	if (!confirm('Hapus kolom ukuran ini beserta datanya?')) {
		return
	}

	sizes.splice(index, 1)
	rebuildTable()
}

// Bangun ulang tabel sambil mempertahankan data
function rebuildTable() {
	const oldRows = [...document.querySelectorAll('#tableBody tr')].map((tr) =>
		[...tr.querySelectorAll('input')].map((input) => input.value),
	)

	makeHeader()

	const body = document.getElementById('tableBody')
	body.innerHTML = ''

	oldRows.forEach((values) => {
		const tr = makeRow()
		const inputs = [...tr.querySelectorAll('input')]

		// Pertahankan Jm dan No Patokan
		inputs[0].value = values[0] || ''
		inputs[1].value = values[1] || ''
		inputs[2].value = values[2] || ''

		// Pertahankan nomor setiap ukuran
		sizes.forEach((_, i) => {
			inputs[3 + i].value = values[3 + i] || ''
		})

		body.append(tr)
	})

	updateStatus()
}

// Update status tabel
function updateStatus() {
	const count = document.querySelectorAll('#tableBody tr').length

	document.getElementById('status').textContent =
		count + ' baris · ' + sizes.length + ' ukuran'
	syncAuto()
	pushHistory()
}

// Reset angka tabel
function resetNumbers() {
	if (
		!confirm(
			'Kosongkan semua angka di tabel? Identitas produksi dan nama ukuran tidak akan dihapus.',
		)
	) {
		return
	}

	document.querySelectorAll('#tableBody input.number-cell').forEach((input) => {
		input.value = ''
	})
	syncAuto()
}

// Cetak
function printPage() {
	window.print()
}

// Ambil daftar nomor dari isi sel, contoh: "5", "1-5", "1,3,7-9"
function parseNumbers(text) {
	const result = []
	text.split(',').forEach((part) => {
		const p = part.trim()
		if (!p) return

		const range = p.match(/^(\d+)\s*[-–]\s*(\d+)$/)
		if (range) {
			const from = parseInt(range[1], 10)
			const to = parseInt(range[2], 10)
			if (from <= to && to - from < 500) {
				for (let n = from; n <= to; n++) result.push(String(n))
				return
			}
		}

		result.push(p)
	})
	return result
}

// Satu label, contoh: 1T atau 1C
function makeLabel(no, suffix, info) {
	const label = document.createElement('div')
	label.className = 'label'

	const big = document.createElement('div')
	big.className = 'label-no'
	big.textContent = no + suffix
	label.append(big)

	const fields = [
		['ROA', info.roa],
		['Babak', info.babak],
		['WO', info.wo],
		['Ukuran', info.size],
		['Jm', info.jm],
	]

	fields.forEach(([name, value]) => {
		if (!value) return
		const line = document.createElement('div')
		line.className = 'label-line'

		const k = document.createElement('span')
		k.textContent = name
		const v = document.createElement('strong')
		v.textContent = value

		line.append(k, v)
		label.append(line)
	})

	return label
}

// Tombol C&T: cetak label nomor T dan C berdampingan
function ctAction() {
	const sheet = document.getElementById('labelSheet')
	sheet.innerHTML = ''

	const get = (id) => document.getElementById(id).value.trim()
	let total = 0

	document.querySelectorAll('#tableBody tr').forEach((tr) => {
		const inputs = [...tr.querySelectorAll('input')]
		const jm = inputs[0].value.trim()

		sizes.forEach((size, i) => {
			const cell = inputs[3 + i]
			if (!cell) return

			parseNumbers(cell.value).forEach((no) => {
				const info = {
					roa: get('roa'),
					babak: get('babak'),
					wo: get('wo'),
					size: size,
					jm: jm,
				}

				const pair = document.createElement('div')
				pair.className = 'label-pair'
				pair.append(makeLabel(no, 'T', info), makeLabel(no, 'C', info))
				sheet.append(pair)
				total++
			})
		})
	})

	if (total === 0) {
		alert('Belum ada nomor di tabel untuk dicetak.')
		return
	}

	document.body.classList.add('print-labels')
	window.print()
}

// Kembalikan tampilan normal setelah dialog cetak ditutup
window.addEventListener('afterprint', () => {
	document.body.classList.remove('print-labels')
	document.body.classList.remove('print-a4')
})

// ===== Cetak Label A4 (2 set per lembar, tiap set berisi semua bagian) =====

// Buat elemen kecil: el('div', 'kelas', 'teks')
function el(tag, className, text) {
	const node = document.createElement(tag)
	if (className) node.className = className
	if (text !== undefined) node.textContent = text
	return node
}

// Kumpulkan semua set label dari tabel, dikelompokkan per lembar: [kiri, kanan]
function buildPages(order) {
	const get = (id) => document.getElementById(id).value.trim()
	const base = { title: get('roa'), wo: get('wo'), babak: get('babak') }

	const data = [...document.querySelectorAll('#tableBody tr')].map((tr) => {
		const inputs = [...tr.querySelectorAll('input')]
		const awal = inputs[1].value.trim()
		const akhir = inputs[2].value.trim()
		return {
			jm: inputs[0].value.trim(),
			range: awal && akhir ? awal + '-' + akhir : awal || akhir,
			cells: sizes.map((_, i) => (inputs[3 + i] ? inputs[3 + i].value : '')),
		}
	})

	const makeSet = (row, i, no) => ({
		...base,
		size: sizes[i],
		no: no,
		pcs: row.jm,
		range: row.range,
	})

	// Semua set dari satu sel (satu sel bisa berisi beberapa nomor)
	const cellSets = (row, i) =>
		i < sizes.length
			? parseNumbers(row.cells[i]).map((no) => makeSet(row, i, no))
			: []

	const pages = []

	if (order === 'pair') {
		// 2 kolom kiri: kiri = kolom pertama, kanan = kolom kedua.
		// Turun ke bawah sampai habis, lalu ulangi untuk 2 kolom berikutnya.
		// Sisa yang tidak punya pasangan (kolom terakhir bila jumlah kolom ganjil,
		// atau selisih nomor dalam satu sel) dikumpulkan lalu dipasangkan sendiri
		// di akhir, sehingga hanya lembar paling akhir yang boleh berisi 1 set.
		const rest = []
		for (let c = 0; c < sizes.length; c += 2) {
			if (c + 1 >= sizes.length) {
				data.forEach((row) => rest.push(...cellSets(row, c)))
				continue
			}
			data.forEach((row) => {
				const left = cellSets(row, c)
				const right = cellSets(row, c + 1)
				const n = Math.min(left.length, right.length)
				for (let k = 0; k < n; k++) pages.push([left[k], right[k]])
				rest.push(...left.slice(n), ...right.slice(n))
			})
		}
		for (let i = 0; i < rest.length; i += 2) {
			pages.push([rest[i], rest[i + 1] || null])
		}
		return pages
	}

	// Urutan berderet: set diisi kiri lalu kanan, 2 set per lembar
	const flat = []
	if (order === 'size') {
		sizes.forEach((_, i) =>
			data.forEach((row) => flat.push(...cellSets(row, i))),
		)
	} else {
		data.forEach((row) =>
			sizes.forEach((_, i) => flat.push(...cellSets(row, i))),
		)
	}
	for (let i = 0; i < flat.length; i += 2) {
		pages.push([flat[i], flat[i + 1] || null])
	}
	return pages
}

// Satu blok: nama bagian + judul + tabel WO/SIZE/BABAK/NO/PCS
function makeA4Block(part, set) {
	const block = el('div', 'a4-block')

	const top = el('div', 'a4-top')
	top.append(el('div', 'a4-part', part), el('div', 'a4-title', set.title))

	const grid = el('div', 'a4-grid')
	grid.append(el('div'))
	;['WO', 'SIZE', 'BABAK', 'NO', 'PCS'].forEach((h) =>
		grid.append(el('div', 'a4-head', h)),
	)
	grid.append(
		el('div', 'a4-cell a4-first', set.range),
		el('div', 'a4-cell', set.wo),
		el('div', 'a4-cell', set.size),
		el('div', 'a4-cell', set.babak),
		el('div', 'a4-cell', set.no),
		el('div', 'a4-cell a4-last', set.pcs),
	)

	block.append(top, grid)
	return block
}

// Tombol Cetak Label A4
function printA4() {
	const pagesData = buildPages(document.getElementById('printOrder').value)
	const total = pagesData.reduce(
		(n, pair) => n + pair.filter(Boolean).length,
		0,
	)
	if (total === 0) {
		alert('Belum ada nomor di tabel untuk dicetak.')
		return
	}

	let parts = document
		.getElementById('parts')
		.value.split(',')
		.map((x) => x.trim())
		.filter(Boolean)
	if (parts.length === 0) {
		parts = [
			'KRAH',
			'DEPAN',
			'SAMBUNG',
			'KANTONG',
			'TANGAN',
			'MANSET',
			'PADDING',
			'KLEP',
		]
	}

	if (
		!confirm(
			'Akan mencetak ' +
				total +
				' set label (' +
				pagesData.length +
				' lembar A4). Lanjut?',
		)
	) {
		return
	}

	const sheet = document.getElementById('a4Sheet')
	sheet.innerHTML = ''

	// Jarak antar label (mm), dibatasi agar semua bagian tetap muat 1 lembar
	let gap = parseFloat(document.getElementById('rowGap').value)
	if (isNaN(gap) || gap < 0) gap = 14
	if (parts.length > 1) {
		gap = Math.min(gap, (270 - parts.length * 19) / (parts.length - 1))
	}
	sheet.style.setProperty('--a4-gap', gap + 'mm')
	sheet.classList.toggle('a4-nobox', !document.getElementById('useBox').checked)

	pagesData.forEach((pair) => {
		const page = el('div', 'a4-page')
		parts.forEach((part) => {
			pair.forEach((set) => {
				page.append(set ? makeA4Block(part, set) : el('div'))
			})
		})
		sheet.append(page)
	})

	document.body.classList.add('print-a4')
	window.print()
}

// Isi tabel dengan data contoh dari foto
function loadExample() {
	if (
		!confirm(
			'Isi tabel dengan data contoh dari foto? Data yang ada sekarang akan diganti.',
		)
	) {
		return
	}

	document.getElementById('roa').value = 'CARBON H-GEH / HBE.VP'
	document.getElementById('babak').value = '7'
	document.getElementById('wo').value = 'AN.102B'

	sizes = ['1/S', '2/M', '2/M', '3/L', '3/L', '4/XL']
	makeHeader()

	const body = document.getElementById('tableBody')
	body.innerHTML = ''

	// [Jm, No awal, No akhir, nomor tiap ukuran...]
	const example = [
		[3, 1, 3, 277, 285, 293, 301, 309, 317],
		[11, 4, 14, 278, 286, 294, 302, 310, 318],
		[14, 15, 28, 279, 287, 295, 303, 311, 319],
		[13, 29, 41, 280, 288, 296, 304, 312, 320],
		[14, 42, 55, 281, 289, 297, 305, 313, 321],
		[14, 56, 69, 282, 290, 298, 306, 314, 322],
		[12, 70, 81, 283, 291, 299, 307, 315, 323],
		[14, 82, 95, 284, 292, 300, 308, 316, 324],
	]

	example.forEach((values) => {
		const tr = makeRow()
		const inputs = [...tr.querySelectorAll('input')]
		values.forEach((v, i) => {
			if (inputs[i]) inputs[i].value = v
		})
		body.append(tr)
	})

	updateStatus()
}

// ===== Nomor otomatis (n+1): isi kiri atas saja, sisanya mengikuti =====

// Matriks sel nomor: grid[baris][ukuran]
function numberGrid() {
	return [...document.querySelectorAll('#tableBody tr')].map((tr) =>
		[...tr.querySelectorAll('input')].slice(3, 3 + sizes.length),
	)
}

// Urutan: turun ke bawah dulu (per kolom ukuran), lalu lanjut ke kolom berikutnya
function syncAuto() {
	const on = document.getElementById('autoNo').checked
	const grid = numberGrid()
	const rowCount = grid.length

	if (on && rowCount > 0) {
		const first = parseInt(grid[0][0].value, 10)
		grid.forEach((row, r) => {
			row.forEach((input, c) => {
				if (r === 0 && c === 0) return
				input.value = isNaN(first) ? '' : String(first + c * rowCount + r)
			})
		})
	}

	grid.forEach((row, r) => {
		row.forEach((input, c) => {
			const locked = on && !(r === 0 && c === 0)
			input.readOnly = locked
			input.classList.toggle('auto-filled', locked)
		})
	})
}

function toggleAuto() {
	const box = document.getElementById('autoNo')
	if (box.checked) {
		const grid = numberGrid()
		const hasOther = grid.some((row, r) =>
			row.some(
				(input, c) => !(r === 0 && c === 0) && input.value.trim() !== '',
			),
		)
		if (
			hasOther &&
			!confirm(
				'Nomor selain kiri atas akan diganti urutan otomatis (n+1). Lanjut?',
			)
		) {
			box.checked = false
			return
		}
	}
	syncAuto()
	pushHistory()
}

document.getElementById('tableBody').addEventListener('input', (e) => {
	const grid = numberGrid()
	if (grid.length && e.target === grid[0][0]) syncAuto()
})

// ===== Undo / Redo =====

let history = []
let hIndex = -1
let restoring = false
let histTimer = null

// Foto kondisi saat ini: identitas, bagian label, ukuran, dan seluruh isi tabel
function getState() {
	const get = (id) => document.getElementById(id).value
	return {
		roa: get('roa'),
		babak: get('babak'),
		wo: get('wo'),
		parts: get('parts'),
		auto: document.getElementById('autoNo').checked,
		sizes: [...sizes],
		rows: [...document.querySelectorAll('#tableBody tr')].map((tr) =>
			[...tr.querySelectorAll('input')].map((input) => input.value),
		),
	}
}

function pushHistory() {
	if (restoring) return
	const snap = JSON.stringify(getState())
	if (history[hIndex] === snap) return

	history.splice(hIndex + 1)
	history.push(snap)
	if (history.length > 100) history.shift()
	hIndex = history.length - 1
	updateHistoryButtons()
}

function restoreState(json) {
	const st = JSON.parse(json)
	restoring = true
	try {
		document.getElementById('roa').value = st.roa
		document.getElementById('babak').value = st.babak
		document.getElementById('wo').value = st.wo
		document.getElementById('parts').value = st.parts
		document.getElementById('autoNo').checked = st.auto

		sizes = [...st.sizes]
		makeHeader()

		const body = document.getElementById('tableBody')
		body.innerHTML = ''
		st.rows.forEach((values) => {
			const tr = makeRow()
			const inputs = [...tr.querySelectorAll('input')]
			values.forEach((v, i) => {
				if (inputs[i]) inputs[i].value = v
			})
			body.append(tr)
		})
		updateStatus()
	} finally {
		restoring = false
	}
	updateHistoryButtons()
}

// Simpan dulu ketikan yang masih menunggu sebelum undo/redo
function flushHistory() {
	if (histTimer) {
		clearTimeout(histTimer)
		histTimer = null
		pushHistory()
	}
}

function undo() {
	flushHistory()
	if (hIndex <= 0) return
	hIndex--
	restoreState(history[hIndex])
}

function redo() {
	flushHistory()
	if (hIndex >= history.length - 1) return
	hIndex++
	restoreState(history[hIndex])
}

function updateHistoryButtons() {
	const u = document.getElementById('undoBtn')
	const r = document.getElementById('redoBtn')
	if (u) u.disabled = hIndex <= 0
	if (r) r.disabled = hIndex >= history.length - 1
}

// Ketikan disimpan sebagai satu langkah setelah berhenti sebentar,
// atau langsung saat kolom ditinggalkan (blur)
document.addEventListener('input', () => {
	clearTimeout(histTimer)
	histTimer = setTimeout(() => {
		histTimer = null
		pushHistory()
	}, 500)
})
document.addEventListener('change', () => {
	clearTimeout(histTimer)
	histTimer = null
	pushHistory()
})

// Ctrl+Z = undo, Ctrl+Y atau Ctrl+Shift+Z = redo
document.addEventListener('keydown', (e) => {
	if (!(e.ctrlKey || e.metaKey)) return
	const k = e.key.toLowerCase()
	if (k === 'z' && !e.shiftKey) {
		e.preventDefault()
		undo()
	} else if (k === 'y' || (k === 'z' && e.shiftKey)) {
		e.preventDefault()
		redo()
	}
})

// Inisialisasi tabel
makeHeader()
document.getElementById('tableBody').append(makeRow())
updateStatus()
