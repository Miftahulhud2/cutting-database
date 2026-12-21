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

	const roaHead = document.createElement('th')
	roaHead.rowSpan = 2
	roaHead.className = 'roa-col'
	roaHead.textContent = 'ROA (opsional)'
	roaHead.title = 'Kosongkan untuk memakai No. ROA di atas'
	top.append(roaHead)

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

	// Jm otomatis dihitung dari No Awal dan No Akhir
	const jmInput = inputCell('', 'Otomatis')
	jmInput.classList.add('jm-cell')
	jmInput.readOnly = true
	jmInput.title = 'Otomatis: (No Akhir + 1) - No Awal'

	const noAwalInput = inputCell('', 'No awal')
	noAwalInput.classList.add('range-start')

	const noAkhirInput = inputCell('', 'No akhir')
	noAkhirInput.classList.add('range-end')

	tr.append(makeTd(jmInput))
	tr.append(makeTd(noAwalInput))
	tr.append(makeTd(noAkhirInput))

	// Satu kolom Nomor untuk setiap ukuran
	sizes.forEach(() => {
		tr.append(makeTd(inputCell('', 'Masukkan nomor')))
	})

	// ROA khusus baris ini (kosong = pakai No. ROA di atas)
	const roaInput = inputCell('', 'Sama seperti atas')
	roaInput.className = 'roa-cell'
	tr.append(makeTd(roaInput))

	// Tombol hapus baris
	const td = document.createElement('td')
	td.className = 'no-print'

	const del = document.createElement('button')
	del.className = 'small danger row-delete'
	del.textContent = '×'
	del.setAttribute('aria-label', 'Hapus baris manual')
	del.title = 'Hapus baris'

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
		const oldSizeCount = values.length - 4
		sizes.forEach((_, i) => {
			inputs[3 + i].value = i < oldSizeCount ? values[3 + i] || '' : ''
		})

		// ROA khusus baris selalu input terakhir
		inputs[inputs.length - 1].value = values[values.length - 1] || ''

		body.append(tr)
	})

	updateStatus()
}

// Hitung Jumlah Patokan (Jm) dari rentang nomor pada setiap baris.
// Rumus: (No Akhir + 1) - No Awal, atau sama dengan No Akhir - No Awal + 1.
function syncJumlahPatokan() {
	document.querySelectorAll('#tableBody tr').forEach((tr) => {
		const jm = tr.querySelector('.jm-cell')
		const noAwal = tr.querySelector('.range-start')
		const noAkhir = tr.querySelector('.range-end')
		if (!jm || !noAwal || !noAkhir) return

		jm.value = calculateJumlahPatokan(noAwal.value, noAkhir.value)
	})
}

// Tandai rasio: setiap baris dengan No Awal = 1 memulai rasio baru.
// Baris sesudahnya ikut warna rasio tersebut sampai ada No Awal = 1 berikutnya.
function markRatios() {
	let group = 0
	document.querySelectorAll('#tableBody tr').forEach((tr) => {
		const awal = tr.querySelectorAll('input')[1]
		const isStart = awal && /^\s*1\s*$/.test(awal.value)
		if (isStart) group++

		;[...tr.classList].forEach((c) => {
			if (c.startsWith('ratio-g')) tr.classList.remove(c)
		})
		tr.classList.toggle('ratio-row', group > 0)
		tr.classList.toggle('ratio-start', isStart)
		if (group > 0) tr.classList.add('ratio-g' + ((group - 1) % 6))

		const noTd = tr.querySelector('.row-no')
		if (noTd) noTd.dataset.r = isStart ? 'Rasio ' + group : ''
	})
	return group
}

// Perbarui teks status dan warna rasio
function refreshStatus() {
	const count = document.querySelectorAll('#tableBody tr').length
	const ratios = markRatios()

	document.getElementById('status').textContent =
		count +
		' baris · ' +
		sizes.length +
		' ukuran' +
		(ratios ? ' · ' + ratios + ' rasio' : '')
}

// Update status tabel
function updateStatus() {
	refreshStatus()
	syncJumlahPatokan()
	syncManualJumlahPatokan()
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
function buildTablePages(order) {
	const get = (id) => document.getElementById(id).value.trim()
	const base = { title: get('roa'), wo: get('wo'), babak: get('babak') }

	const data = [...document.querySelectorAll('#tableBody tr')].map((tr) => {
		const inputs = [...tr.querySelectorAll('input')]
		const awal = inputs[1].value.trim()
		const akhir = inputs[2].value.trim()
		return {
			roa: inputs[inputs.length - 1].value.trim(),
			jm: inputs[0].value.trim(),
			range: awal && akhir ? awal + '-' + akhir : awal || akhir,
			cells: sizes.map((_, i) => (inputs[3 + i] ? inputs[3 + i].value : '')),
		}
	})

	const makeSet = (row, i, no) => ({
		...base,
		title: row.roa || base.title,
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
		// Sisa dibagi dua dulu: separuh pertama di kiri, separuh kedua di kanan,
		const half = Math.floor(rest.length / 2)
		for (let i = 0; i < half; i++) {
			pages.push([rest[i], rest[half + i]])
		}
		if (rest.length % 2 === 1) {
			pages.push([rest[rest.length - 1], null])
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

// Label manual: tiap baris = 1 lembar (kiri | kanan); Babak, ROA, WO mengikuti isian atas
function buildManualPages() {
	const get = (id) => document.getElementById(id).value.trim()
	const base = { title: get('roa'), wo: get('wo'), babak: get('babak') }
	const pages = []

	document.querySelectorAll('#manualBody tr').forEach((tr) => {
		const side = (name) => {
			const value = (field) =>
				tr.querySelector(
					`.manual-${field}[data-side="${name}"]`,
				)?.value.trim() || ''

			const jm = value('jm')
			const awal = value('start')
			const akhir = value('end')
			const size = value('size')
			const no = value('no')
			const hasData = [awal, akhir, size, no].some(Boolean)

			return hasData
				? {
						...base,
						range: awal && akhir ? awal + '-' + akhir : awal || akhir,
						size,
						no,
						pcs: jm,
					}
				: null
		}

		const left = side('left')
		const right = side('right')
		if (left || right) pages.push([left, right])
	})
	return pages
}

// Semua lembar: dari tabel dulu, lalu label manual
function buildPages(order) {
	return [...buildTablePages(order), ...buildManualPages()]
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
	renderAndPrint(buildPages(document.getElementById('printOrder').value))
}

// Susun lembar A4 dari daftar [kiri, kanan] lalu cetak
function renderAndPrint(pagesData) {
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

// ===== C&T: label yang sama, dicetak berpasangan dengan akhiran berbeda =====
// Contoh: babak 1 -> kiri "1T", kanan "1C" (akhiran ditanyakan dulu)

let ctLast = { left: 'T', right: 'C' }
try {
	const saved = JSON.parse(localStorage.getItem('ctSuffix'))
	if (
		saved &&
		typeof saved.left === 'string' &&
		typeof saved.right === 'string'
	) {
		ctLast = saved
	}
} catch (e) {}

function ctAction() {
	document.getElementById('ctLeft').value = ctLast.left
	document.getElementById('ctRight').value = ctLast.right
	document.getElementById('ctDialog').showModal()
	document.getElementById('ctLeft').select()
}

function ctCancel() {
	document.getElementById('ctDialog').close()
}

function ctConfirm() {
	const left = document.getElementById('ctLeft').value.trim()
	const right = document.getElementById('ctRight').value.trim()
	ctLast = { left, right }
	try {
		localStorage.setItem('ctSuffix', JSON.stringify(ctLast))
	} catch (e) {}
	document.getElementById('ctDialog').close()

	// Urutan nomor mengikuti pilihan urutan; tiap nomor menjadi satu lembar
	const order = document.getElementById('printOrder').value
	const sets = buildPages(order).flat().filter(Boolean)
	const pagesData = sets.map((set) => [
		{ ...set, babak: set.babak + left },
		{ ...set, babak: set.babak + right },
	])
	renderAndPrint(pagesData)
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

document.getElementById('tableBody').addEventListener('input', refreshStatus)

document.getElementById('tableBody').addEventListener('input', (e) => {
	// Perbarui Jm setiap kali No Awal atau No Akhir berubah.
	if (
		e.target.classList.contains('range-start') ||
		e.target.classList.contains('range-end')
	) {
		syncJumlahPatokan()
		pushHistory()
	}

	// Nomor otomatis n+1 yang sudah tersedia tetap berjalan seperti biasa.
	const grid = numberGrid()
	if (grid.length && e.target === grid[0][0]) syncAuto()
})

// Sinkronkan Jm Label Manual untuk sisi kiri dan kanan secara terpisah.
document.getElementById('manualBody').addEventListener('input', (e) => {
	if (
		e.target.classList.contains('manual-start') ||
		e.target.classList.contains('manual-end')
	) {
		syncManualJumlahPatokan(e.target.closest('tr'))
	}
})

// ===== Label manual =====

function makeManualRow(values = []) {
	const tr = document.createElement('tr')

	const noTd = document.createElement('td')
	noTd.className = 'no-print mrow-no'
	tr.append(noTd)

	// Setiap sisi memiliki 5 kolom sesuai header:
	// Jm (otomatis), No Awal, No Akhir, Size, dan No.
	const fields = [
		{ key: 'jm', placeholder: 'Otomatis', className: 'manual-jm', readOnly: true },
		{ key: 'start', placeholder: 'No awal', className: 'manual-start' },
		{ key: 'end', placeholder: 'No akhir', className: 'manual-end' },
		{ key: 'size', placeholder: 'Size', className: 'manual-size' },
		{ key: 'no', placeholder: 'No', className: 'manual-no' },
	]

	for (let side = 0; side < 2; side++) {
		fields.forEach((field, index) => {
			const input = inputCell('', field.placeholder)
			input.className = 'manual-cell ' + field.className
			input.dataset.side = side === 0 ? 'left' : 'right'
			input.dataset.field = field.key
			input.readOnly = Boolean(field.readOnly)
			if (field.readOnly) {
				input.title = 'Otomatis: (No Akhir + 1) - No Awal'
				input.tabIndex = -1
			}
			input.value = values[side * 5 + index] || ''

			const td = makeTd(input)
			if (side === 1 && index === 0) td.classList.add('side-start')
			tr.append(td)
		})
	}

	const td = document.createElement('td')
	td.className = 'no-print'
	const del = document.createElement('button')
	del.className = 'small danger row-delete'
	del.type = 'button'
	del.textContent = '×'
	del.setAttribute('aria-label', 'Hapus baris manual')
	del.title = 'Hapus baris'
	del.onclick = () => {
		tr.remove()
		pushHistory()
	}
	td.append(del)
	tr.append(td)

	syncManualJumlahPatokan(tr)
	return tr
}

// Perhitungan yang sama untuk tabel utama dan Label Manual.
function calculateJumlahPatokan(noAwal, noAkhir) {
	const awalText = String(noAwal ?? '').trim()
	const akhirText = String(noAkhir ?? '').trim()
	if (awalText === '' || akhirText === '') return ''

	const awal = Number(awalText)
	const akhir = Number(akhirText)

	if (
		!Number.isSafeInteger(awal) ||
		!Number.isSafeInteger(akhir) ||
		awal < 0 ||
		akhir < awal ||
		akhir >= Number.MAX_SAFE_INTEGER
	) {
		return ''
	}

	return String((akhir + 1) - awal)
}

// Hitung Jm pada sisi kiri dan kanan di setiap baris manual.
function syncManualJumlahPatokan(row = null) {
	const rows = row
		? [row]
		: [...document.querySelectorAll('#manualBody tr')]

	rows.forEach((tr) => {
		;['left', 'right'].forEach((side) => {
			const jm = tr.querySelector(
				`.manual-jm[data-side="${side}"]`,
			)
			const awal = tr.querySelector(
				`.manual-start[data-side="${side}"]`,
			)
			const akhir = tr.querySelector(
				`.manual-end[data-side="${side}"]`,
			)
			if (jm && awal && akhir) {
				jm.value = calculateJumlahPatokan(awal.value, akhir.value)
			}
		})
	})
}
function addManualRow() {
	const tr = makeManualRow()
	document.getElementById('manualBody').append(tr)
	tr.querySelector('input').focus()
	pushHistory()
}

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
		manual: [...document.querySelectorAll('#manualBody tr')].map((tr) =>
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

		const mbody = document.getElementById('manualBody')
		mbody.innerHTML = ''
		;(st.manual || []).forEach((values) => mbody.append(makeManualRow(values)))

		updateStatus()
		syncManualJumlahPatokan()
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
