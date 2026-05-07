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
  'farmacia': Heart,
  'educação': Book,
  'educacao': Book,
  'curso': Book,
  'treinamento': Book,
  'frete': Truck,
  'logística': Truck,
  'logistica': Truck,
  
  // Geral/Fallback
  'outro': Tag,
  'outros': Tag,
  'geral': Briefcase,
  'pessoal': Users,
  'presente': Gift,
  'favorito': Star,
  'diversos': Tag,
}

/**
 * Returns a Lucide icon component based on category or description keywords.
 * Smart matching handles synonyms and common business terms.
 */
export function getIconForCategory(category: string, description: string = '') {
  const desc = (description || '').toLowerCase()
  const cat = (category || '').toLowerCase()

  // 1. Exact match for category name in our dictionary
  if (categoryIcons[cat]) return categoryIcons[cat]

  // 2. Try to find by keywords in description (high priority)
  // We look for exact word matches first
  const words = desc.split(/[\s,.-]+/)
  for (const word of words) {
    if (word.length > 2 && categoryIcons[word]) return categoryIcons[word]
  }

  // 3. Partial match in description
  for (const [key, icon] of Object.entries(categoryIcons)) {
    if (key.length > 3 && desc.includes(key)) return icon
  }

  // 4. Default fallback based on whether it's a known generic category
  return categoryIcons['outro']
}

/**
 * Checks if a category string is one of our "standard" ones
 */
export function isStandardCategory(category: string, type: 'entrada' | 'saida') {
  const standard = type === 'entrada' 
    ? ['venda', 'serviço', 'servico', 'investimento', 'outro']
    : ['aluguel', 'estoque', 'marketing', 'ferramentas', 'impostos', 'outro']
  
  return standard.includes(category.toLowerCase())
}
