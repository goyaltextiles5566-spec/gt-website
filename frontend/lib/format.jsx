export const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2,
})

export const percentage = new Intl.NumberFormat('en-IN', { style: 'percent', maximumFractionDigits: 0 })

// Wraps every number in a string so it can use the dedicated numeral font.
export function Num({ children }) {
  return String(children).split(/(\d[\d.,]*)/).map((part, index) => (
    index % 2 ? <span className="num" key={index}>{part}</span> : part
  ))
}

export function displayPhone(phone) {
  return phone.replace(/^(\+91)(\d{5})(\d{5})$/, '$1 $2 $3')
}
