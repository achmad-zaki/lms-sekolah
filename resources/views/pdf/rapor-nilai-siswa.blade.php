<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Rekap Nilai Akademik Siswa</title>
    <style>
        @page { margin: 18mm 15mm; }
        body { font-family: DejaVu Sans, sans-serif; font-size: 10px; color: #14231f; margin: 0; }
        .header { border-bottom: 2px solid #0f6e56; padding-bottom: 10px; margin-bottom: 14px; }
        .school-name { font-size: 15px; font-weight: bold; color: #0f6e56; margin: 0 0 2px 0; }
        .school-address { font-size: 9px; color: #4a5954; margin: 0 0 8px 0; }
        .report-title { font-size: 13px; font-weight: bold; margin: 0 0 3px 0; }
        .meta { font-size: 9px; color: #4a5954; margin: 0; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; margin-bottom: 14px; }
        th, td { border: 1px solid #d5dbd7; padding: 6px 8px; text-align: left; }
        th { background-color: #e8f5f0; color: #0b5643; font-weight: bold; font-size: 9px; }
        .num { text-align: right; }
        .section-title { font-size: 11px; font-weight: bold; margin: 14px 0 6px 0; color: #0f6e56; }
    </style>
</head>
<body>
    <div class="header">
        <p class="school-name">{{ $school?->nama_sekolah ?? 'LMS Sekolah' }}</p>
        <p class="school-address">{{ $school?->alamat ?? 'Sistem Informasi Akademik Sekolah' }}</p>
        <p class="report-title">Rekap Nilai Akademik Siswa</p>
        <p class="meta">
            Nama: <strong>{{ $siswa->nama_lengkap }}</strong> | NIS: <strong>{{ $siswa->nis }}</strong> | Rata-rata Keseluruhan: <strong>{{ $overallAverage ?? '-' }}</strong> | Dicetak: {{ $printedAt }}
        </p>
    </div>

    <p class="section-title">Rata-rata per Mata Pelajaran</p>
    <table>
        <thead>
            <tr>
                <th>Kode</th>
                <th>Mata Pelajaran</th>
                <th>Guru</th>
                <th class="num">KKM</th>
                <th class="num">Rata-rata</th>
                <th>Keterangan</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($subjectAverages as $subject)
                <tr>
                    <td>{{ $subject['kode_mapel'] }}</td>
                    <td>{{ $subject['nama_mapel'] }}</td>
                    <td>{{ $subject['guru'] }}</td>
                    <td class="num">{{ $subject['kkm'] }}</td>
                    <td class="num">{{ $subject['rata_rata'] ?? '-' }}</td>
                    <td>
                        @if ($subject['tuntas'] === true)
                            Tuntas
                        @elseif ($subject['tuntas'] === false)
                            Perlu Perbaikan
                        @else
                            Belum ada nilai
                        @endif
                    </td>
                </tr>
            @empty
                <tr>
                    <td colspan="6">Belum ada data mata pelajaran.</td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <p class="section-title">Rincian Nilai Tugas, Kuis &amp; Ujian</p>
    <table>
        <thead>
            <tr>
                <th>Tanggal</th>
                <th>Mata Pelajaran</th>
                <th>Jenis</th>
                <th>Judul</th>
                <th class="num">Nilai</th>
                <th>Catatan Guru</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($items as $item)
                <tr>
                    <td>{{ $item['tanggal_label'] }}</td>
                    <td>{{ $item['mapel'] }}</td>
                    <td>{{ $item['jenis'] }}</td>
                    <td>{{ $item['judul'] }}</td>
                    <td class="num">{{ $item['nilai'] }} / {{ $item['nilai_maksimal'] }}</td>
                    <td>{{ $item['feedback'] ?? '-' }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="6">Belum ada nilai yang dipublikasikan.</td>
                </tr>
            @endforelse
        </tbody>
    </table>
</body>
</html>
