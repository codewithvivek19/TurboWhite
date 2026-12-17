import Btn from '../components/ui/Btn'

export default function NotFound() {
  return (
    <section className="wrap flex min-h-[70vh] flex-col items-start justify-center pb-20 pt-40">
      <h1 className="h-display max-w-[14ch]">This page has left the table.</h1>
      <p className="lead mt-6 max-w-[40ch]">The link may be old, or the page may have moved. Everything Turbo offers is one click from the home page.</p>
      <Btn to="/" size="lg" className="mt-10">Back to home</Btn>
    </section>
  )
}
