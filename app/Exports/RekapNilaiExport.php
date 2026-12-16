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

class RekapNilaiExport implements FromArray, ShouldAutoSize, WithColumnFormatting, WithStyles, WithTitle
{
    /**
     * @param  list<array{
     *     siswa_id: int,
     *     nis: string,
     *     nama_lengkap: string,
     *     kelas_nama: string,
     *     tugas_count: int,
     *     rata_tugas: float|null,
     *     kuis_count: int,
     *     rata_kuis: float|null,
     *     rata_keseluruhan: float|null,
     * }>  $rows
     */
    public function __construct(
        private readonly array $rows,
        private readonly string $subtitle,
        private readonly ?float $avgTugas,
        private readonly ?float $avgKuis,
    ) {}

    public function title(): string
    {
        return 'Rekap Nilai';
    }

    /**
     * @return list<list<int|float|string|null>>
     */
    public function array(): array
    {
        $data = [
            ['REKAPITULASI NILAI SISWA'],
            [$this->subtitle],
            [],
            [
                'No',
                'NIS',
                'Nama Siswa',
                'Kelas',
                'Tugas Dinilai',
                'Rata-rata Tugas',
                'Kuis Dinilai',
                'Rata-rata Kuis',
                'Rata-rata Akhir',
            ],
        ];

        foreach ($this->rows as $index => $row) {
            $data[] = [
                $index + 1,
                $row['nis'],
                $row['nama_lengkap'],
                $row['kelas_nama'],
                $row['tugas_count'],
                $row['rata_tugas'] ?? '-',
                $row['kuis_count'],
                $row['rata_kuis'] ?? '-',
                $row['rata_keseluruhan'] ?? '-',
            ];
        }

        $data[] = [
            '',
            '',
            'Rata-rata Keseluruhan',
            '',
            '',
            $this->avgTugas ?? '-',
            '',
            $this->avgKuis ?? '-',
            '',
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

        $sheet->mergeCells('A1:I1');
        $sheet->mergeCells('A2:I2');

        $sheet->getStyle("A4:I{$lastRow}")->applyFromArray([
            'borders' => [
                'allBorders' => [
                    'borderStyle' => Border::BORDER_THIN,
                    'color' => ['rgb' => 'D5DBD7'],
                ],
            ],
        ]);

        $sheet->getStyle("A5:A{$lastRow}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
        $sheet->getStyle("E5:I{$lastRow}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);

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
