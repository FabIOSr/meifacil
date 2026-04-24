import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/analises')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/analises"!</div>
}
