import { Injectable } from '@nestjs/common';
import { PassThrough } from 'stream';
import * as ExcelJS from 'exceljs';
import { CustomerServiceRecordReportItemDto } from '@application/dto';
import {
  CustomerServiceRecordReportKind,
  getCustomerServiceRecordReportColumns,
} from './customer-service-record-report-columns';

@Injectable()
export class CustomerServiceRecordXlsxService {
  create(
    kind: CustomerServiceRecordReportKind,
    items: AsyncIterable<CustomerServiceRecordReportItemDto>,
  ): PassThrough {
    const stream = new PassThrough();
    void this.write(kind, items, stream).catch((error: unknown) => {
      stream.destroy(error instanceof Error ? error : new Error(String(error)));
    });
    return stream;
  }

  private async write(
    kind: CustomerServiceRecordReportKind,
    items: AsyncIterable<CustomerServiceRecordReportItemDto>,
    stream: PassThrough,
  ): Promise<void> {
    const workbook = new ExcelJS.stream.xlsx.WorkbookWriter({
      stream,
      useStyles: true,
      useSharedStrings: false,
    });
    const sheet = workbook.addWorksheet(
      kind === 'services' ? 'Servicios' : 'Cuentas por cobrar',
      { views: [{ state: 'frozen', ySplit: 1 }] },
    );
    const columns = getCustomerServiceRecordReportColumns(kind);
    sheet.columns = columns.map((column) => ({
      header: column.header,
      key: column.header,
      width: column.width,
    }));
    const header = sheet.getRow(1);
    header.height = 34;
    header.font = {
      name: 'Aptos',
      size: 11,
      bold: true,
      color: { argb: 'FFFFFFFF' },
    };
    header.alignment = {
      vertical: 'middle',
      horizontal: 'left',
      wrapText: true,
      indent: 1,
    };
    header.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF28345A' },
    };
    header.eachCell((cell) => {
      cell.border = {
        bottom: { style: 'medium', color: { argb: 'FF14A3A3' } },
      };
    });
    header.commit();
    for await (const item of items) {
      if (stream.destroyed) break;
      const row = sheet.addRow(
        columns.map((column) => {
          const value = column.value(item);
          if (typeof value === 'string' && /^\s*[=+\-@]/.test(value))
            return `'${value}`;
          return value;
        }),
      );
      row.eachCell((cell) => {
        if (cell.value instanceof Date) cell.numFmt = 'dd/mm/yyyy';
        cell.alignment = { vertical: 'top', wrapText: true };
      });
      row.commit();
    }
    sheet.commit();
    await workbook.commit();
  }
}
