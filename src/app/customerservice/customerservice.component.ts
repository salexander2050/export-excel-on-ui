import { Component, inject } from '@angular/core';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { Table, TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import * as XLSX from 'xlsx';
import customersData from '../data.json';

type Customer = {
  name: string;
  country: string;
  company: string;
  representative: string;
};

@Component({
  selector: 'app-customerservice',
  standalone: true,
  imports: [ButtonModule, TableModule, ToastModule],
  providers: [MessageService],
  templateUrl: './customerservice.component.html',
  styleUrl: './customerservice.component.scss'
})
export class CustomerserviceComponent {
  private readonly messageService = inject(MessageService);

  protected readonly customers: Customer[] = customersData as Customer[];
  protected isExporting = false;
  protected isSheetJsExporting = false;

  protected async exportTable(table: Table<Customer>): Promise<void> {
    if (this.isExporting) {
      return;
    }

    const currentPageRows = this.getCurrentPageRows(table);
    if (!currentPageRows.length) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Nothing to export',
        detail: 'There are no rows on the current page.'
      });
      return;
    }

    this.isExporting = true;

    try {
      const response = await fetch('/api/export/current-page', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ rows: currentPageRows })
      });

      if (!response.ok) {
        throw new Error(`Export failed with status ${response.status}`);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');

      anchor.href = url;
      anchor.download = 'customers-current-page.xlsx';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);

      this.messageService.add({
        severity: 'success',
        summary: 'Export ready',
        detail: `${currentPageRows.length} rows were exported to Excel.`
      });
    } catch (error) {
      console.error('Excel export failed', error);
      this.messageService.add({
        severity: 'error',
        summary: 'Export failed',
        detail: 'Unable to export the current page. Please try again.'
      });
    } finally {
      this.isExporting = false;
    }
  }

  protected exportWithSheetJs(table: Table<Customer>): void {
    if (this.isSheetJsExporting) {
      return;
    }

    const currentPageRows = this.getCurrentPageRows(table);
    if (!currentPageRows.length) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Nothing to export',
        detail: 'There are no rows on the current page.'
      });
      return;
    }

    this.isSheetJsExporting = true;

    try {
      const worksheetRows: string[][] = [
        ['Name', 'Country', 'Company', 'Representative'],
        ...currentPageRows.map((row) => [
          String(row.name ?? ''),
          String(row.country ?? ''),
          String(row.company ?? ''),
          String(row.representative ?? '')
        ])
      ];

      const worksheet = XLSX.utils.aoa_to_sheet(worksheetRows);
      const workbook = XLSX.utils.book_new();

      XLSX.utils.book_append_sheet(workbook, worksheet, 'Customers');
      XLSX.writeFile(workbook, 'customers-current-page-sheetjs.xlsx');

      this.messageService.add({
        severity: 'success',
        summary: 'Export ready',
        detail: `${currentPageRows.length} rows were exported with SheetJS.`
      });
    } catch (error) {
      console.error('SheetJS Excel export failed', error);
      this.messageService.add({
        severity: 'error',
        summary: 'Export failed',
        detail: 'Unable to export with SheetJS. Please try again.'
      });
    } finally {
      this.isSheetJsExporting = false;
    }
  }

  private getCurrentPageRows(table: Table<Customer>): Customer[] {
    const source = (table.processedData as Customer[] | undefined) ?? this.customers;
    const first = table.first ?? 0;
    const rows = table.rows ?? 10;

    return source.slice(first, first + rows);
  }
}