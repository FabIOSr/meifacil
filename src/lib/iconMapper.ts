import { 
  Scissors, 
  ShoppingBag, 
  Wrench, 
  Utensils, 
  Car, 
  Brush, 
  Package, 
  Laptop, 
  Smartphone, 
  Home, 
  TrendingUp, 
  AlertCircle,
  Truck,
  Coffee,
  Zap,
  ShoppingCart,
  DollarSign,
  Tag,
  Briefcase,
  Users,
  Star,
  Gift,
  Heart,
  Plane,
  Book,
  Wallet,
  CreditCard,
  Banknote
} from 'lucide-react'

// Mapeamento de categorias/termos para ícones do Lucide
export const categoryIcons: Record<string, any> = {
  // Entradas
  'venda': ShoppingBag,
  'serviço': Scissors,
  'servico': Scissors,
  'investimento': TrendingUp,
  'vendi': ShoppingBag,
  'recebi': DollarSign,
  'pagamento': DollarSign,
  'pix': Banknote,
  'salário': Wallet,
  'salario': Wallet,
  
  // Saídas
  'aluguel': Home,
  'estoque': Package,
  'marketing': Zap,
  'ferramentas': Wrench,
  'impostos': AlertCircle,
  'gasolina': Car,
  'combustível': Car,
  'combustivel': Car,
  'uber': Car,
  'transporte': Truck,
  'comida': Utensils,
  'restaurante': Utensils,
  'almoço': Utensils,
  'jantar': Utensils,
  'café': Coffee,
  'cafe': Coffee,
  'mercado': ShoppingCart,
  'supermercado': ShoppingCart,
  'beleza': Brush,
  'cabelo': Scissors,
  'unha': Brush,
  'limpeza': Brush,
  'internet': Smartphone,
  'celular': Smartphone,
  'software': Laptop,
  'equipamento': Wrench,
  'assinatura': CreditCard,
  'mensalidade': CreditCard,
  'viagem': Plane,
  'saúde': Heart,
  'saude': Heart,
  'farmácia': Heart,
  'educação': Book,
  'educacao': Book,
  'curso': Book,
  
  // Geral/Fallback
  'outro': Tag,
  'outros': Tag,
  'geral': Briefcase,
  'pessoal': Users,
  'presente': Gift,
  'favorito': Star,
}

export function getIconForCategory(category: string, description: string = '') {
  const desc = (description || '').toLowerCase()
  const cat = (category || '').toLowerCase()

  // 1. Tenta encontrar por palavras-chave na descrição (prioridade alta)
  // Procuramos por match exato de palavras para evitar falso-positivo em frases longas
  const words = desc.split(/\s+/)
  for (const word of words) {
    if (categoryIcons[word]) return categoryIcons[word]
  }

  // 2. Tenta encontrar se a descrição contém a chave (match parcial)
  for (const [key, icon] of Object.entries(categoryIcons)) {
    if (desc.includes(key)) return icon
  }

  // 3. Tenta encontrar pelo nome da categoria
  if (categoryIcons[cat]) return categoryIcons[cat]

  // 4. Fallback padrão
  return Tag
}
