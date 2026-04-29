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
  Briefcase
} from 'lucide-react'

// Mapeamento de categorias/termos para ícones do Lucide
export const categoryIcons: Record<string, any> = {
  // Entradas
  'venda': ShoppingBag,
  'serviço': Scissors,
  'investimento': TrendingUp,
  'vendi': ShoppingBag,
  'recebi': DollarSign,
  'pagamento': DollarSign,
  
  // Saídas
  'aluguel': Home,
  'estoque': Package,
  'marketing': Zap,
  'ferramentas': Wrench,
  'impostos': AlertCircle,
  'gasolina': Car,
  'combustível': Car,
  'combustivel': Car,
  'transporte': Truck,
  'comida': Utensils,
  'restaurante': Utensils,
  'mercado': ShoppingCart,
  'beleza': Brush,
  'cabelo': Scissors,
  'unha': Brush,
  'limpeza': Brush,
  'internet': Smartphone,
  'celular': Smartphone,
  'software': Laptop,
  'equipamento': Wrench,
  'café': Coffee,
  'cafe': Coffee,
  
  // Geral/Fallback
  'outro': Tag,
  'outros': Tag,
  'geral': Briefcase
}

export function getIconForCategory(category: string, description: string = '') {
  const desc = description.toLowerCase()
  const cat = category.toLowerCase()

  // 1. Tenta encontrar por palavras-chave na descrição (mais específico)
  for (const [key, icon] of Object.entries(categoryIcons)) {
    if (desc.includes(key)) return icon
  }

  // 2. Tenta encontrar pelo nome da categoria
  if (categoryIcons[cat]) return categoryIcons[cat]

  // 3. Fallback padrão
  return Tag
}
