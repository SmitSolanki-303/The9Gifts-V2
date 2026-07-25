import React from 'react'
import Link from 'next/link'

export const BeforeLogin: React.FC = () => {
  return (
    <div>
      <p>
        <b>Welcome to your dashboard!</b>
        {' This is where site admins will log in to manage your store. Customers will need to '}
        <Link href={`${process.env.PAYLOAD_PUBLIC_SERVER_URL}/login`}>log in to the site instead</Link>
        {' to access their user account, order history, and more.'}
      </p>
    </div>
  )
}
