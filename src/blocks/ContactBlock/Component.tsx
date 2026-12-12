'use client'
import type { Form as FormType } from '@payloadcms/plugin-form-builder/types'

import { RichText } from '@/components/RichText'
import { Button } from '@/components/ui/button'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { useRouter } from 'next/navigation'
import React, { useCallback, useState } from 'react'
import { FormProvider, useForm } from 'react-hook-form'

import { getClientSideURL } from '@/utilities/getURL'
import { Mail, MapPin, Phone } from 'lucide-react'
import { DefaultDocumentIDType } from 'payload'
import { useWebsiteSettings } from '@/providers/WebsiteSettings'
import { buildInitialFormState } from '../Form/buildInitialFormState'
import { fields } from '../Form/fields'

export type Value = unknown
export interface Property {
  [key: string]: Value
}
export interface Data {
  [key: string]: Property | Property[]
}

export type ContactBlockType = {
  blockName?: string
  blockType?: 'contactBlock'
  title: string
  subtitle?: string | null
  useCentralizedContact?: boolean | null
  whatsappNumber?: string | null
  emailAddress?: string | null
  physicalAddress?: SerializedEditorState | null
  mapIframeUrl?: string | null
  enableIntro?: boolean
  form: FormType
  introContent?: SerializedEditorState
}

export const ContactBlock: React.FC<
  ContactBlockType & {
    id?: DefaultDocumentIDType
  }
> = (props) => {
  const {
    title,
    subtitle,
    useCentralizedContact,
    whatsappNumber,
    emailAddress,
    physicalAddress,
    mapIframeUrl,
    enableIntro,
    form: formFromProps,
    form: { id: formID, confirmationMessage, confirmationType, redirect, submitButtonLabel } = {},
    introContent,
  } = props

  const websiteSettings = useWebsiteSettings()
  const useCentral = useCentralizedContact !== false
  const displayPhone = useCentral
    ? websiteSettings.whatsappNumber || websiteSettings.contactPhone || whatsappNumber || ''
    : whatsappNumber || websiteSettings.whatsappNumber || websiteSettings.contactPhone || ''
  const displayEmail = useCentral
    ? websiteSettings.contactEmail || emailAddress || ''
    : emailAddress || websiteSettings.contactEmail || ''
  const displayAddressText = useCentral ? websiteSettings.businessAddress : ''

  const formMethods = useForm({
    defaultValues: buildInitialFormState(formFromProps?.fields || []),
  })
  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = formMethods

  const [isLoading, setIsLoading] = useState(false)
  const [hasSubmitted, setHasSubmitted] = useState<boolean>()
  const [error, setError] = useState<{ message: string; status?: string } | undefined>()
  const router = useRouter()

  let safeMapUrl = mapIframeUrl
  if (safeMapUrl?.includes('<iframe') && safeMapUrl.includes('src="')) {
    const match = safeMapUrl.match(/src="([^"]+)"/)
    if (match?.[1]) {
      safeMapUrl = match[1]
    }
  }

  const onSubmit = useCallback(
    (data: Data) => {
      let loadingTimerID: ReturnType<typeof setTimeout>
      const submitForm = async () => {
        setError(undefined)

        const dataToSend = Object.entries(data).map(([name, value]) => ({
          field: name,
          value,
        }))

        loadingTimerID = setTimeout(() => {
          setIsLoading(true)
        }, 1000)

        try {
          const req = await fetch(`${getClientSideURL()}/api/form-submissions`, {
            body: JSON.stringify({
              form: formID,
              submissionData: dataToSend,
            }),
            headers: {
              'Content-Type': 'application/json',
            },
            method: 'POST',
          })

          const res = await req.json()

          clearTimeout(loadingTimerID)

          if (req.status >= 400) {
            setIsLoading(false)
            setError({
              message: res.errors?.[0]?.message || 'Internal Server Error',
              status: res.status,
            })
            return
          }

          setIsLoading(false)
          setHasSubmitted(true)

          if (confirmationType === 'redirect' && redirect) {
            const { url } = redirect
            const redirectUrl = url
            if (redirectUrl) router.push(redirectUrl)
          } else {
            // Reset the form and go back to normal state after 5 seconds
            setTimeout(() => {
              setHasSubmitted(false)
              reset()
            }, 5000)
          }
        } catch (err) {
          console.warn(err)
          setIsLoading(false)
          setError({
            message: 'Something went wrong.',
          })
        }
      }

      void submitForm()
    },
    [router, formID, redirect, confirmationType],
  )

  return (
    <section className="w-full bg-background border-t border-border/50">
      <div className="container mx-auto">
        <div className="max-w-2xl mx-auto mb-8 text-center">
          {subtitle && (
            <p className="mb-4 text-[10px] sm:text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              {subtitle}
            </p>
          )}
          {title && (
            <h2 className="font-serif italic text-3xl sm:text-4xl text-foreground">{title}</h2>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24">
          {/* Left Column: Info & Map */}
          <div className="flex flex-col">
            <div className="flex flex-col space-y-8 mb-8">
              {displayPhone && (
                <div className="flex items-start space-x-4 group">
                  <div className="p-3 border border-border text-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                    <Phone size={24} strokeWidth={1} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] sm:text-xs uppercase tracking-widest text-muted-foreground mb-1">
                      WhatsApp / Phone
                    </span>
                    <a
                      href={`https://wa.me/${displayPhone.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-serif italic text-xl sm:text-2xl hover:text-primary transition-colors"
                    >
                      {displayPhone}
                    </a>
                  </div>
                </div>
              )}

              {displayEmail && (
                <div className="flex items-start space-x-4 group">
                  <div className="p-3 border border-border text-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                    <Mail size={24} strokeWidth={1} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] sm:text-xs uppercase tracking-widest text-muted-foreground mb-1">
                      Email Us
                    </span>
                    <a
                      href={`mailto:${displayEmail}`}
                      className="font-serif italic text-xl sm:text-2xl hover:text-primary transition-colors"
                    >
                      {displayEmail}
                    </a>
                  </div>
                </div>
              )}

              {(displayAddressText || physicalAddress) && (
                <div className="flex items-start space-x-4 group">
                  <div className="p-3 border border-border text-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                    <MapPin size={24} strokeWidth={1} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] sm:text-xs uppercase tracking-widest text-muted-foreground mb-2">
                      Visit Us
                    </span>
                    {displayAddressText ? (
                      <p className="text-foreground font-serif italic text-lg sm:text-xl leading-relaxed whitespace-pre-line">
                        {displayAddressText}
                      </p>
                    ) : (
                      physicalAddress && (
                        <div className="text-foreground font-serif italic text-lg sm:text-xl leading-relaxed">
                          <RichText data={physicalAddress} enableGutter={false} />
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Grayscale Google Maps Iframe */}
            {safeMapUrl && (
              <div className="w-full aspect-[4/3] relative border border-border overflow-hidden bg-muted">
                <iframe
                  src={safeMapUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="grayscale hover:grayscale-0 transition-all duration-700"
                ></iframe>
              </div>
            )}
          </div>

          {/* Right Column: The Form */}
          <div className="flex flex-col">
            <div className="p-6 md:p-8 border border-border bg-canvas-light shadow-sm">
              <h3 className="font-serif italic text-xl sm:text-2xl mb-4">Send a Message</h3>

              {enableIntro && introContent && !hasSubmitted && (
                <RichText className="mb-8" data={introContent} enableGutter={false} />
              )}

              <FormProvider {...formMethods}>
                {!isLoading && hasSubmitted && confirmationType === 'message' && (
                  <div className="p-6 border border-primary bg-primary/5 text-primary text-center">
                    <RichText data={confirmationMessage} />
                  </div>
                )}

                {isLoading && !hasSubmitted && (
                  <p className="text-muted-foreground animate-pulse">
                    Sending message, please wait...
                  </p>
                )}

                {error && (
                  <div className="text-red-500 mb-6 border-l-2 border-red-500 pl-4 py-2">
                    {`${error.status || '500'}: ${error.message || ''}`}
                  </div>
                )}
                {!hasSubmitted && formFromProps && (
                  <form id={formID} onSubmit={handleSubmit(onSubmit)}>
                    <div className="mb-6">
                      {typeof formFromProps === 'object' &&
                        formFromProps.fields &&
                        formFromProps.fields?.map((field, index) => {
                          const Field: React.FC<any> | undefined =
                            fields?.[field.blockType as keyof typeof fields]

                          if (Field) {
                            return (
                              <div className="mb-4 last:mb-0" key={index}>
                                <Field
                                  form={formFromProps}
                                  {...field}
                                  {...formMethods}
                                  control={control}
                                  errors={errors}
                                  register={register}
                                />
                              </div>
                            )
                          }
                          return null
                        })}
                    </div>

                    <Button
                      form={formID}
                      type="submit"
                      variant="default"
                      className="w-full h-12 text-[10px] sm:text-xs tracking-widest"
                    >
                      {submitButtonLabel || 'SUBMIT'}
                    </Button>
                  </form>
                )}
              </FormProvider>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
