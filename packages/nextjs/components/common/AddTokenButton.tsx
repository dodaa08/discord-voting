"use client";
import React, { useState } from 'react'
import HoverButton from './HoverButton'

const AddTokenButton = () => {
    return (
        <>
            <HoverButton
                isLink={true}
                href='https://tally.so/r/mKrZrA' formTarget='_blank'
                className="fixed bottom-6 right-6 z-50 scale-110 shadow-glow"
            >
                <div className="flex items-center gap-[0.4rem]">
                    <span>Apply for listing</span>
                </div>
            </HoverButton>
        </>
    )
}

export default AddTokenButton