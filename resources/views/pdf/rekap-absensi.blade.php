<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Rekapitulasi Kehadiran Siswa</title>
    <style>
        @page {
            margin: 18mm 15mm;
        }
        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 10px;
            color: #14231f;
            margin: 0;
        }
        .header {
            border-bottom: 2px solid #0f6e56;
            padding-bottom: 10px;
            margin-bottom: 14px;
        }
        .school-name {
            font-size: 15px;
            font-weight: bold;
            color: #0f6e56;
            margin: 0 0 2px 0;
        }
        .school-address {
            font-size: 9px;
            color: #4a5954;
            margin: 0 0 8px 0;
        }
        .report-title {
            font-size: 13px;
            font-weight: bold;
            margin: 0 0 3px 0;
        }
        .report-subtitle {
            font-size: 9px;
            color: #4a5954;
            margin: 0;
        }
        .summary-table {
            width: 100%;
            border-collapse: separate;
            border-spacing: 6px 0;
            margin: 0 -6px 12px -6px;
        }
        .summary-card {
            background-color: #f7f8f6;
            border: 1px solid #d5dbd7;
            border-radius: 4px;
            padding: 8px 10px;
            width: 33.33%;
        }
        .summary-label {
            font-size: 8px;
            color: #4a5954;
            text-transform: uppercase;
        }
        .summary-value {
            font-size: 14px;
            font-weight: bold;
            margin-top: 3px;
            color: #14231f;
        }
        table.data-table {
            width: 100%;
            border-collapse: collapse;
        }
        table.data-table thead {
            display: table-header-group;
        }
        table.data-table th {
            background-color: #0f6e56;
            color: #ffffff;
            font-weight: bold;
            text-align: left;
            padding: 7px 6px;
            border: 1px solid #0f6e56;
            font-size: 9px;
        }
        table.data-table td {
            padding: 6px;
            border: 1px solid #d5dbd7;
            font-size: 9px;
        }
        table.data-table tbody tr:nth-child(even) {
            background-color: #f7f8f6;
        }
        table.data-table tfoot td {
            background-color: #e8f5f0;
            font-weight: bold;
            padding: 7px 6px;
            border: 1px solid #d5dbd7;
            font-size: 9px;
        }
        .text-center {
            text-align: center;
        }
        .text-right {
            text-align: right;
        }
        .mono {
            font-family: DejaVu Sans Mono, monospace;
        }
    </style>
</head>
<body>
    <div class="header">
        <p class="school-name">{{ $schoolName }}</p>
        @if ($schoolAddress !== '')
            <p class="school-address">{{ $schoolAddress }}</p>
        @endif
        <p class="report-title">REKAPITULASI KEHADIRAN SISWA</p>
        <p class="report-subtitle">{{ $subtitle }}</p>
    </div>

    <table class="summary-table">
        <tr>
            <td class="summary-card">
                <div class="summary-label">Total Catatan Absensi</div>
                <div class="summary-value">{{ number_format($summary['total_records'], 0, ',', '.') }}</div>
            </td>
            <td class="summary-card">
                <div class="summary-label">Total Hadir</div>
                <div class="summary-value">{{ number_format($summary['hadir_total'], 0, ',', '.') }}</div>
            </td>
            <td class="summary-card">
                <div class="summary-label">Persentase Kehadiran</div>
                <div class="summary-value">{{ $summary['attendance_rate'] }}%</div>
            </td>
        </tr>
    </table>

    <table class="data-table">
        <thead>
            <tr>
                <th class="text-center" style="width: 28px;">No</th>
                <th style="width: 75px;">NIS</th>
                <th>Nama Siswa</th>
                <th style="width: 85px;">Kelas</th>
                <th class="text-center" style="width: 42px;">Hadir</th>
                <th class="text-center" style="width: 38px;">Izin</th>
                <th class="text-center" style="width: 38px;">Sakit</th>
                <th class="text-center" style="width: 38px;">Alpa</th>
                <th class="text-center" style="width: 42px;">Total</th>
                <th class="text-right" style="width: 58px;">Kehadiran</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($rows as $index => $row)
                <tr>
                    <td class="text-center">{{ $index + 1 }}</td>
                    <td class="mono">{{ $row['nis'] }}</td>
                    <td>{{ $row['nama_lengkap'] }}</td>
                    <td>{{ $row['kelas_nama'] }}</td>
                    <td class="text-center">{{ $row['hadir_count'] }}</td>
                    <td class="text-center">{{ $row['izin_count'] }}</td>
                    <td class="text-center">{{ $row['sakit_count'] }}</td>
                    <td class="text-center">{{ $row['alpa_count'] }}</td>
                    <td class="text-center">{{ $row['total_count'] }}</td>
                    <td class="text-right">{{ $row['persentase_hadir'] }}%</td>
                </tr>
            @empty
                <tr>
                    <td colspan="10" class="text-center">Tidak ada data siswa.</td>
                </tr>
            @endforelse
        </tbody>
        <tfoot>
            <tr>
                <td colspan="4">Total Keseluruhan</td>
                <td class="text-center">{{ $summary['hadir_total'] }}</td>
                <td colspan="3"></td>
                <td class="text-center">{{ $summary['total_records'] }}</td>
                <td class="text-right">{{ $summary['attendance_rate'] }}%</td>
            </tr>
        </tfoot>
    </table>
</body>
</html>
