import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { marked } from 'marked'

const contentDir = path.join(process.cwd(), 'src/content')

export function getAllSlugs(): string[] {
  return fs.readdirSync(contentDir)
    .filter(file => file.endsWith('.md'))
    .map(file => file.replace(/\.md$/, ''))
}

export function getPage(slug: string): { title: string; content: string } {
  const filePath = path.join(contentDir, `${slug}.md`)
  const fileContent = fs.readFileSync(filePath, 'utf8')
  const { data, content } = matter(fileContent)
  const html = marked.parse(content)
  return {
    title: data.title || slug,
    content: html,
  }
}
