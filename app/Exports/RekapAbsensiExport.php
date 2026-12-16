<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithColumnFormatting;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithTitle;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\NumberFormat;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class RekapAbsensiExport implements FromArray, ShouldAutoSize, WithColumnFormatting, WithStyles, WithTitle
{
    /**
     * @param  list<array{
     *     siswa_id: int,
     *     nis: string,
     *     nama_lengkap: string,
     *     kelas_nama: string,
     *     hadir_count: int,
     *     izin_count: int,
     *     sakit_count: int,
     *     alpa_count: int,
     *     total_count: int,
     *     persentase_hadir: float,
     * }>  $rows
     */
    public function __construct(
        private readonly array $rows,
        private readonly string $subtitle,
        private readonly int $hadirTotal,
        private readonly int $totalRecords,
        private readonly float $attendanceRate,
    ) {}

    public function title(): string
    {
        return 'Rekap Absensi';
    }

    /**
     * @return list<list<int|float|string>>
     */
    public function array(): array
    {
        $data = [
            ['REKAPITULASI KEHADIRAN SISWA'],
            [$this->subtitle],
            [],
            [
                'No',
                'NIS',
                'Nama Siswa',
                'Kelas',
                'Hadir',
                'Izin',
                'Sakit',
                'Alpa',
                'Total',
                'Kehadiran (%)',
            ],
        ];

        foreach ($this->rows as $index => $row) {
            $data[] = [
                $index + 1,
                $row['nis'],
                $row['nama_lengkap'],
                $row['kelas_nama'],
                $row['hadir_count'],
                $row['izin_count'],
                $row['sakit_count'],
                $row['alpa_count'],
                $row['total_count'],
                $row['persentase_hadir'],
            ];
        }

        $data[] = [
            '',
            '',
            'Total Keseluruhan',
            '',
            $this->hadirTotal,
            '',
            '',
            '',
            $this->totalRecords,
            $this->attendanceRate,
        ];

        return $data;
    }

    /**
     * @return array<string, string>
     */
    public function columnFormats(): array
    {
        return [
            'B' => NumberFormat::FORMAT_TEXT,
        ];
    }

    /**
     * @return array<int|string, array<string, mixed>>
     */
    public function styles(Worksheet $sheet): array
    {
        $lastRow = 4 + count($this->rows) + 1;

        $sheet->mergeCells('A1:J1');
        $sheet->mergeCells('A2:J2');

        $sheet->getStyle("A4:J{$lastRow}")->applyFromArray([
            'borders' => [
                'allBorders' => [
                    'borderStyle' => Border::BORDER_THIN,
                    'color' => ['rgb' => 'D5DBD7'],
                ],
            ],
        ]);

        $sheet->getStyle("A5:A{$lastRow}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
        $sheet->getStyle("E5:J{$lastRow}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);

        return [
            1 => [
                'font' => ['bold' => true, 'size' => 14, 'color' => ['rgb' => '14231F']],
            ],
            2 => [
                'font' => ['size' => 10, 'color' => ['rgb' => '4A5954']],
            ],
            4 => [
                'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => '0F6E56'],
                ],
                'alignment' => [
                    'horizontal' => Alignment::HORIZONTAL_CENTER,
                    'vertical' => Alignment::VERTICAL_CENTER,
                ],
            ],
            $lastRow => [
                'font' => ['bold' => true, 'color' => ['rgb' => '14231F']],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => 'E8F5F0'],
                ],
            ],
        ];
    }
}
