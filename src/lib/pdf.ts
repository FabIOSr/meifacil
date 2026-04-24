import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'

interface ReportData {
  userName: string
  month: string
  transactions: any[]
  income: number
  expenses: number
  balance: number
}

export const generateMonthlyReport = (data: ReportData) => {
  const doc = new jsPDF()
  const { userName, month, transactions, income, expenses, balance } = data

  // Colors
  const brandGreen: [number, number, number] = [42, 157, 84] // #2A9D54
  const brandCoral: [number, number, number] = [224, 92, 75] // #E05C4B

  // Header
  doc.setFontSize(22)
  doc.setTextColor(42, 157, 84)
  doc.text('MEI Fácil', 14, 20)
  
  doc.setFontSize(12)
  doc.setTextColor(100, 100, 100)
  doc.text(`Relatório Financeiro - ${month}`, 14, 28)
  doc.text(`Empreendedor(a): ${userName}`, 14, 34)

  // Summary Cards (simulated)
  doc.setDrawColor(240, 240, 240)
  doc.setFillColor(249, 245, 237) // off-white
  doc.roundedRect(14, 42, 182, 30, 3, 3, 'F')

  doc.setFontSize(10)
  doc.setTextColor(150, 150, 150)
  doc.text('ENTRADAS', 25, 52)
  doc.text('SAÍDAS', 85, 52)
  doc.text('SALDO FINAL', 145, 52)

  doc.setFontSize(14)
  doc.setTextColor(42, 157, 84)
  doc.text(`R$ ${income.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 25, 62)
  
  doc.setTextColor(224, 92, 75)
  doc.text(`R$ ${expenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 85, 62)
  
  doc.setTextColor(0, 0, 0)
  doc.text(`R$ ${balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 145, 62)

  // Table
  const tableRows = transactions.map(t => [
    t.data.split('-').reverse().join('/'),
    t.descricao || 'Sem descrição',
    t.categoria || 'Outro',
    t.tipo === 'entrada' ? '+' : '-',
    `R$ ${t.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
  ])

  autoTable(doc, {
    startY: 80,
    head: [['Data', 'Descrição', 'Categoria', '', 'Valor']],
    body: tableRows,
    headStyles: { fillColor: brandGreen },
    alternateRowStyles: { fillColor: [250, 250, 250] },
    columnStyles: {
      3: { cellWidth: 10, halign: 'center' },
      4: { halign: 'right' }
    },
    didParseCell: (cellData) => {
      if (cellData.section === 'body' && cellData.column.index === 4) {
        const row = transactions[cellData.row.index]
        if (row.tipo === 'entrada') {
          cellData.cell.styles.textColor = brandGreen
        } else {
          cellData.cell.styles.textColor = brandCoral
        }
      }
    }
  })

  // Footer
  const pageCount = (doc as any).internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(150, 150, 150)
    doc.text(
      `Gerado por MEI Fácil em ${new Date().toLocaleDateString('pt-BR')} - Página ${i} de ${pageCount}`,
      14,
      doc.internal.pageSize.getHeight() - 10
    )
  }

  doc.save(`MEI_Facil_Relatorio_${month.replace(' ', '_')}.pdf`)
}
